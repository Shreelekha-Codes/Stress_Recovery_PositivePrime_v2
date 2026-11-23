#!/usr/bin/env node
/*
 * Checks a deployed Cloudflare Worker receiver end to end, before any participant uses it.
 * Needs Node.js 18 or newer; no packages.
 *
 *   node test_upload.mjs https://stress-recovery-upload.<you>.workers.dev
 *   node test_upload.mjs <worker URL> --origin https://arc-positive-prime.github.io
 *        (--origin is needed once ALLOWED_ORIGINS is set on the Worker)
 *
 * It sends one small fake upload, complete/TEST__<random>.json, then the same
 * file again. Expected: "saved", then "already exists (409)". Afterwards the
 * file is in your data repo; delete it there when you are done testing.
 */

const args = process.argv.slice(2);
const url = args.find((a) => /^https?:\/\//.test(a) && args[args.indexOf(a) - 1] !== "--origin");
const oi = args.indexOf("--origin");
const origin = oi >= 0 ? args[oi + 1] : "";

if (!url) {
  console.log("Usage: node test_upload.mjs <worker URL> [--origin <study site origin>]");
  process.exit(2);
}

const code = Math.random().toString(36).slice(2, 10).toUpperCase();
const fileName = `TEST__${code}.json`;
const body = JSON.stringify({
  schema_version: "2.0",
  app_version: "test",
  study: "stress_recovery_positive_prime",
  upload: { folder: "complete", file_name: fileName, seq: 1 },
  status: "test",
  last_step: "connection-test",
  saved_at: new Date().toISOString(),
  note: "Connection test from test_upload.mjs. Not participant data; safe to delete.",
});

const headers = { "Content-Type": "text/plain;charset=utf-8" };
if (origin) headers.Origin = origin;

async function post(label) {
  const res = await fetch(url, { method: "POST", headers, body });
  const text = await res.text();
  console.log(`${label}: HTTP ${res.status}  ${text}`);
  if (res.headers.get("access-control-allow-origin") !== "*") {
    console.log("  ! the reply has no Access-Control-Allow-Origin: * header; browsers would count uploads as failed");
  }
  return res.status;
}

let ok = true;
try {
  const h = await fetch(url);
  console.log(`Health check: HTTP ${h.status}  ${await h.text()}`);

  const first = await post(`Upload complete/${fileName}`);
  if (first === 403) {
    console.log("  ! origin not allowed: ALLOWED_ORIGINS is set on the Worker. Run again with");
    console.log("    --origin <one of the addresses in ALLOWED_ORIGINS>");
    process.exit(1);
  }
  if (first !== 200) {
    ok = false;
    console.log("  ! expected 200. Open the Worker's logs in the Cloudflare dashboard to see why (see README, Troubleshooting).");
  }
  const second = await post("Same file again        ");
  if (second !== 409) {
    ok = false;
    console.log("  ! expected 409 (the file already exists and must not be overwritten).");
  }
} catch (err) {
  ok = false;
  console.log(`Could not reach the Worker: ${err.message}`);
}

console.log(ok
  ? `\nOK. Check that complete/${fileName} is in your data repo, then delete it there.`
  : "\nNot working yet. See the Troubleshooting section of the README.");
process.exit(ok ? 0 : 1);
