/*
 * Cloudflare Worker receiver: saves every upload of the study as a file in a
 * PRIVATE GitHub repository.
 *
 *   study page (GitHub Pages) ──POST──▶ this Worker ──GitHub API──▶ private data repo
 *
 * The GitHub token lives only here, as a Worker secret. The study page knows
 * only this Worker's address (CONFIG.DATA.UPLOAD_URL), so the token is never
 * visible to participants.
 *
 * It follows the receiver protocol of the study (receivers/README.md, section 1):
 *   POST, body = the participant JSON as text (Content-Type text/plain)
 *   → saved unchanged as <DATA_PATH><upload.folder>/<upload.file_name>
 *   → 200 {"ok":true} when saved
 *   → 409 when that file already exists (the browser reads this as "already saved")
 *   → every reply carries Access-Control-Allow-Origin: *
 *   An existing file is never overwritten.
 *
 * Settings (Cloudflare dashboard → the Worker → Settings → Variables and Secrets):
 *   GITHUB_TOKEN     SECRET. Fine-grained token: only the data repo, Contents = Read and write.
 *   GITHUB_OWNER     user or organisation that owns the data repo, e.g. ARC-positive-prime
 *   GITHUB_REPO      the PRIVATE data repo, e.g. Stress_Recovery_PositivePrime_Data
 *   GITHUB_BRANCH    optional; default = the repo's default branch
 *   DATA_PATH        optional folder inside the repo, e.g. "data"; default = repo root
 *   SAVE_FOLDERS     optional; which uploads to keep. Default "complete,progress,quit".
 *                    "complete,quit" skips the ~16 progress snapshots per person.
 *   ALLOWED_ORIGINS  optional; comma-separated site addresses allowed to upload,
 *                    e.g. "https://arc-positive-prime.github.io". Default = any.
 *   STUDY            optional; the "study" value an upload must carry.
 *                    Default "stress_recovery_positive_prime"; "*" = accept any.
 *
 * Nothing in the study code needs to change; only CONFIG.DATA.UPLOAD_URL.
 */

const DEFAULT_STUDY = "stress_recovery_positive_prime";
const DEFAULT_FOLDERS = "complete,progress,quit";
const KNOWN_FOLDERS = new Set(["complete", "progress", "quit"]);
const NAME_RE = /^[A-Za-z0-9_.-]{1,200}\.json$/;
const MAX_BYTES = 10 * 1024 * 1024;     // 10 MB per upload
const HEAD_BYTES = 4096;                // the "study" and "upload" keys are at the start of the file
const GITHUB_API = "https://api.github.com";
const SAVE_ATTEMPTS = 4;

export default {
  async fetch(request, env) {
    try {
      return await handle(request, env);
    } catch (err) {
      console.error("Unexpected error:", err && err.stack || err);
      return reply(500, { ok: false, error: "receiver error" });
    }
  },
};

async function handle(request, env) {
  if (request.method === "OPTIONS") return reply(204, null);
  if (request.method === "GET") return reply(200, { ok: true, status: "running" });
  if (request.method !== "POST") return reply(405, { ok: false, error: "method not allowed" });

  const configProblem = checkConfig(env);
  if (configProblem) {
    console.error("Configuration problem:", configProblem);
    return reply(500, { ok: false, error: "receiver not configured" });
  }

  if (!originAllowed(request, env)) {
    return reply(403, { ok: false, error: "origin not allowed" });
  }

  const declared = Number(request.headers.get("content-length") || 0);
  if (declared > MAX_BYTES) return reply(413, { ok: false, error: "too large" });
  const bytes = new Uint8Array(await request.arrayBuffer());
  if (bytes.length === 0) return reply(400, { ok: false, error: "empty body" });
  if (bytes.length > MAX_BYTES) return reply(413, { ok: false, error: "too large" });

  const meta = readMeta(bytes);
  if (!meta) return reply(400, { ok: false, error: "body is not a study upload" });

  const study = String(env.STUDY ?? DEFAULT_STUDY).trim();
  if (study !== "*" && meta.study !== study) {
    return reply(400, { ok: false, error: "unexpected study" });
  }
  if (!KNOWN_FOLDERS.has(meta.folder) || !NAME_RE.test(meta.fileName) || meta.fileName.includes("..")) {
    return reply(400, { ok: false, error: "bad upload.folder / upload.file_name" });
  }

  // Uploads of a folder that is switched off are acknowledged, so the browser
  // does not keep retrying them, but not stored.
  if (!saveFolders(env).has(meta.folder)) {
    return reply(200, { ok: true, skipped: true });
  }

  const path = dataPrefix(env) + meta.folder + "/" + meta.fileName;
  const result = await saveToGitHub(env, path, bytes);

  if (result.status === "saved") {
    console.log(`saved ${path} (${(bytes.length / 1024).toFixed(0)} KB)`);
    return reply(200, { ok: true });
  }
  if (result.status === "exists") return reply(409, { ok: false, error: "exists" });
  if (result.status === "busy") return reply(503, { ok: false, error: "storage busy, try again" });
  console.error(`Could not save ${path}: ${result.detail}`);
  return reply(500, { ok: false, error: "could not save" });
}

// ── Reading the upload ──────────────────────────────────────────────────────
// The study writes  {"schema_version":…,"app_version":…,"study":"…","upload":{"folder":"…","file_name":"…",…},…}
// so the start of the body is enough. Reading only that keeps the Worker
// fast for large files. If the pattern is not found, the whole body is parsed.
function readMeta(bytes) {
  const head = new TextDecoder().decode(bytes.subarray(0, HEAD_BYTES));
  if (!head.trimStart().startsWith("{")) return null;
  const up = head.match(/"upload"\s*:\s*\{\s*"folder"\s*:\s*"([^"]{1,40})"\s*,\s*"file_name"\s*:\s*"([^"]{1,220})"/);
  const st = head.match(/"study"\s*:\s*"([^"]{0,100})"/);
  if (up) return { folder: up[1], fileName: up[2], study: st ? st[1] : "" };
  try {
    const j = JSON.parse(new TextDecoder().decode(bytes));
    if (!j || !j.upload) return null;
    return { folder: String(j.upload.folder || ""), fileName: String(j.upload.file_name || ""), study: String(j.study || "") };
  } catch (_) {
    return null;
  }
}

// ── Saving to GitHub ────────────────────────────────────────────────────────
// PUT /repos/{owner}/{repo}/contents/{path} without a "sha" can only CREATE a
// file: if the file exists, GitHub refuses (422), so nothing is overwritten.
async function saveToGitHub(env, path, bytes) {
  const url = contentsUrl(env, path);
  const body = JSON.stringify({
    message: `Add ${path}`,
    content: toBase64(bytes),
    ...(env.GITHUB_BRANCH ? { branch: env.GITHUB_BRANCH } : {}),
  });

  let last = "";
  for (let attempt = 0; attempt < SAVE_ATTEMPTS; attempt++) {
    if (attempt > 0) await sleep(400 * 2 ** attempt + Math.random() * 300);
    let res;
    try {
      res = await fetch(url, { method: "PUT", headers: githubHeaders(env), body });
    } catch (err) {
      last = `network error: ${err && err.message || err}`;
      continue;
    }
    if (res.status === 201 || res.status === 200) return { status: "saved" };

    const detail = await res.text().catch(() => "");
    last = `GitHub ${res.status}: ${detail.slice(0, 300)}`;

    if (res.status === 422) {
      // Most likely "sha wasn't supplied": the file is already there.
      if (await fileExists(env, path)) return { status: "exists" };
      return { status: "error", detail: last };
    }
    // 409 here means two uploads changed the branch at the same moment.
    // NOT passed on as 409, which the browser would read as "already saved".
    if (res.status === 409 || res.status === 429 || res.status >= 500) continue;
    if (res.status === 403 && (res.headers.get("retry-after") || res.headers.get("x-ratelimit-remaining") === "0")) {
      continue;   // GitHub rate limit
    }
    // 401 bad token, 403 no permission, 404 repo not found / token has no access
    return { status: "error", detail: last };
  }
  console.warn(`Gave up after ${SAVE_ATTEMPTS} attempts: ${last}`);
  return { status: "busy" };
}

async function fileExists(env, path) {
  const ref = env.GITHUB_BRANCH ? `?ref=${encodeURIComponent(env.GITHUB_BRANCH)}` : "";
  try {
    const res = await fetch(contentsUrl(env, path) + ref, { method: "GET", headers: githubHeaders(env) });
    return res.status === 200;
  } catch (_) {
    return false;
  }
}

function contentsUrl(env, path) {
  const enc = (s) => encodeURIComponent(String(s).trim());
  const p = path.split("/").map(encodeURIComponent).join("/");
  return `${GITHUB_API}/repos/${enc(env.GITHUB_OWNER)}/${enc(env.GITHUB_REPO)}/contents/${p}`;
}

function githubHeaders(env) {
  return {
    "Authorization": `Bearer ${env.GITHUB_TOKEN}`,
    "Accept": "application/vnd.github+json",
    "X-GitHub-Api-Version": "2022-11-28",
    "Content-Type": "application/json",
    "User-Agent": "stress-recovery-upload-worker",
  };
}

// ── Settings ────────────────────────────────────────────────────────────────
function checkConfig(env) {
  const missing = ["GITHUB_TOKEN", "GITHUB_OWNER", "GITHUB_REPO"].filter((k) => !String(env[k] || "").trim());
  if (missing.length) return `missing ${missing.join(", ")}`;
  if (dataPrefix(env) === null) return "DATA_PATH may only contain letters, digits, _ . - and /";
  const unknown = [...saveFolders(env)].filter((f) => !KNOWN_FOLDERS.has(f));
  if (unknown.length) return `SAVE_FOLDERS has unknown folder(s): ${unknown.join(", ")}`;
  return "";
}

function saveFolders(env) {
  return new Set(String(env.SAVE_FOLDERS || DEFAULT_FOLDERS).split(",").map((s) => s.trim()).filter(Boolean));
}

// "" for the repo root, otherwise "a/b/". null if invalid.
function dataPrefix(env) {
  const p = String(env.DATA_PATH || "").trim().replace(/^\/+|\/+$/g, "");
  if (!p) return "";
  if (!/^[A-Za-z0-9_.\-/]+$/.test(p) || p.split("/").some((s) => !s || s === "." || s === "..")) return null;
  return p + "/";
}

function originAllowed(request, env) {
  const list = String(env.ALLOWED_ORIGINS || "").split(",").map((s) => s.trim().replace(/\/+$/, "")).filter(Boolean);
  if (!list.length) return true;
  const origin = request.headers.get("Origin");
  return !!origin && list.includes(origin);
}

// ── Helpers ─────────────────────────────────────────────────────────────────
function reply(status, obj) {
  return new Response(obj === null ? null : JSON.stringify(obj), {
    status,
    headers: {
      "Content-Type": "application/json",
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type",
      "Cache-Control": "no-store",
    },
  });
}

function toBase64(bytes) {
  if (typeof bytes.toBase64 === "function") return bytes.toBase64();
  let bin = "";
  const CHUNK = 0x8000;
  for (let i = 0; i < bytes.length; i += CHUNK) {
    bin += String.fromCharCode.apply(null, bytes.subarray(i, i + CHUNK));
  }
  return btoa(bin);
}

function sleep(ms) {
  return new Promise((r) => setTimeout(r, ms));
}
