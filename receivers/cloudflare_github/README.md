# Receiver: Cloudflare Worker → private GitHub repo

Saves every upload of the study as a `.json` file in a **private** GitHub
repository. No Microsoft, Google or Azure account is needed.

```
study page (GitHub Pages) ──POST──▶ Cloudflare Worker ──GitHub API──▶ private data repo
  knows only the Worker URL          holds the GitHub token            complete/ progress/ quit/
```

The GitHub token is stored **only in the Worker**, as a secret. The study page
only knows the Worker's address, so participants can never see the token.

| File | What it is |
|---|---|
| `worker.js` | The Worker code. Paste it into Cloudflare. |
| `test_upload.mjs` | Checks the deployed Worker before any participant uses it (needs Node.js). |
| `wrangler.toml` | Only for deploying from the command line. Not needed for the dashboard route. |

---

## 0. Before you start: check with your ethics approval

- Participant data **passes through Cloudflare** (not stored there) and is
  **stored in GitHub**. Both are US companies. Make sure your ethics approval
  and UTS data rules allow this.
- **Deleting a file in GitHub does not erase it.** It stays in the repo's
  history. If a participant withdraws, removing their data completely means
  rewriting the history or recreating the repo. Plan for this.
- The data repo must be **private** and **separate** from the study site's repo.

---

## 1. Create the private data repo

1. On github.com: **+ → New repository**.
2. Owner: your account or the organisation (e.g. `ARC-positive-prime`).
   Name: e.g. `Stress_Recovery_PositivePrime_Data`.
3. Choose **Private**.
4. Tick **Add a README file**, so the repo has a first commit and a default branch.
5. **Create repository**.

Do not use the repo that hosts the study page. That one is served publicly.

## 2. Create the GitHub token

1. On github.com: your picture → **Settings → Developer settings →
   Personal access tokens → Fine-grained tokens → Generate new token**.
2. **Token name:** e.g. `stress-recovery-upload-worker`.
3. **Resource owner:** whoever owns the data repo (you or the organisation).
4. **Expiration:** a date **after** the end of data collection. When it
   expires, uploads stop working.
5. **Repository access:** **Only select repositories** → the data repo only.
6. **Permissions → Repository permissions → Contents: Read and write.**
   Leave everything else at "No access" (Metadata: Read-only is added automatically).
7. **Generate token** and copy it. GitHub shows it only once.

If the data repo belongs to an **organisation**, an organisation owner may
have to allow fine-grained tokens and approve this one (organisation
**Settings → Personal access tokens**). Until it is approved, uploads fail
with GitHub 403 or 404.

Keep the token private. Never put it in `config.js` or in any repo.

## 3. Create the Worker

1. Sign up at **cloudflare.com** (the free plan is enough to start).
2. In the dashboard: **Workers & Pages → Create → Create Worker**
   (the "Hello World" starter). Name it e.g. `stress-recovery-upload`.
   Click **Deploy**.
3. Click **Edit code**. Delete everything in the editor, paste the whole of
   `worker.js`, and click **Deploy**.

Cloudflare renames buttons from time to time; the steps stay the same.

## 4. Add the settings

In the Worker: **Settings → Variables and Secrets → Add**.

| Name | Type | Value |
|---|---|---|
| `GITHUB_TOKEN` | **Secret** | the token from step 2 |
| `GITHUB_OWNER` | Text | owner of the data repo, e.g. `ARC-positive-prime` |
| `GITHUB_REPO` | Text | the data repo, e.g. `Stress_Recovery_PositivePrime_Data` |

Optional:

| Name | Default | Use |
|---|---|---|
| `ALLOWED_ORIGINS` | any | Only accept uploads from your study site, e.g. `https://arc-positive-prime.github.io`. Use the **origin only**: no repo path, no trailing slash. Several: separate with commas. Add it once everything works (step 7). |
| `SAVE_FOLDERS` | `complete,progress,quit` | `complete,quit` stores only the final file and the "page closed early" file. See "Limits". |
| `DATA_PATH` | repo root | e.g. `data` puts files in `data/complete/…` |
| `GITHUB_BRANCH` | default branch | another branch to save to |
| `STUDY` | `stress_recovery_positive_prime` | uploads with another `study` value are refused. `*` accepts any. |

Save, and deploy again if the dashboard asks.

## 5. Check the Worker

1. Copy the Worker's address from its overview page, e.g.
   `https://stress-recovery-upload.<your-subdomain>.workers.dev`.
2. Open it in a browser. You should see `{"ok":true,"status":"running"}`.
3. Run the test (Node.js 18 or newer), from this folder:

   ```
   node test_upload.mjs https://stress-recovery-upload.<your-subdomain>.workers.dev
   ```

   Expected:

   ```
   Upload complete/TEST__XXXXXXXX.json: HTTP 200  {"ok":true}
   Same file again        : HTTP 409  {"ok":false,"error":"exists"}
   OK.
   ```

4. In the data repo, check that `complete/TEST__XXXXXXXX.json` is there.
   Delete it when you are done testing.

## 6. Connect the study

In the study's `js/config.js`:

```js
DATA: {
  UPLOAD_URL: "https://stress-recovery-upload.<your-subdomain>.workers.dev",
  ...
```

Publish the study, then do one pilot run from its real address:

```
https://<your study address>/?pilot=1&quick=1
```

Afterwards the data repo should have files in `progress/` (one per step) and
`complete/` (one at the end). Close a second pilot run halfway to see a file
appear in `quit/`.

## 7. Lock it to your site

Set `ALLOWED_ORIGINS` (step 4) to your study site's origin, e.g.
`https://arc-positive-prime.github.io`, and run another pilot. From now on the
test script needs `--origin`:

```
node test_upload.mjs <worker URL> --origin https://arc-positive-prime.github.io
```

This stops other websites from sending data through your Worker from a
browser. It cannot stop someone who writes their own script, because the
origin of a script can be faked. See "Security".

---

## Getting the data

Clone the data repo once, then pull to update:

```
git clone https://github.com/<owner>/<data repo>.git
cd <data repo>
git pull
```

Point the analysis at that folder (it contains `complete/`, `progress/`, `quit/`):

```
python analysis/analyze.py <path to the cloned data repo>
```

If you set `DATA_PATH`, point it at that subfolder instead.

## Troubleshooting

Look at the Worker's logs first: Cloudflare dashboard → the Worker →
**Logs** (or **Observability**) → live / real-time logs, then run the test
again. The Worker writes the reason for every failure there.

| You see | Cause | Fix |
|---|---|---|
| Browser console: `Upload failed: HTTP 500`; log: `missing GITHUB_OWNER…` | a setting is missing | step 4 |
| log: `GitHub 401` | token wrong or expired | make a new token (step 2), replace the secret |
| log: `GitHub 404` | owner or repo name wrong, or the token has no access to that repo | check the names; check "Only select repositories" includes the data repo |
| log: `GitHub 403` | token lacks **Contents: Read and write**, or the organisation has not approved it | step 2 |
| HTTP 403 `origin not allowed` | `ALLOWED_ORIGINS` doesn't match the site | use exactly `https://<host>`, no path |
| HTTP 503 `storage busy` | many uploads at once, or GitHub's rate limit | the browser retries by itself; if frequent, see "Limits" |
| log: `Exceeded CPU limit` | a very large file on the free plan | see "Limits" |
| test: HTTP 400 `unexpected study` | `STUDY` setting differs from the file's `study` | remove `STUDY` or set it to `stress_recovery_positive_prime` |

## Limits

- **Uploads per participant.** With the defaults each person causes about 16
  progress uploads plus one complete file. Each one is a commit in the data
  repo. GitHub limits how fast content can be created (in the order of tens
  per minute and some hundreds per hour; check GitHub's current documentation
  on secondary rate limits). If many people take part at the same time:
  - set `SAVE_FOLDERS` to `complete,quit` on the Worker, **and**
  - set `UPLOAD_PROGRESS: false` in the study's `config.js`, so the browser
    doesn't send progress files at all.

  You then lose the step-by-step snapshots of people who drop out; the `quit`
  file (sent when the page is closed) is still saved, but it can be partial.
- **Cloudflare free plan:** a daily request limit (about 100,000) and a small
  CPU-time limit per request. A 1 MB file took about 16 ms on a laptop in
  testing; if the logs show `Exceeded CPU limit`, the Workers Paid plan
  (about US$5 a month) raises the limit. Check Cloudflare's current pricing.
- **File size:** the Worker refuses uploads over 10 MB.

## Security

- The token is only in the Worker. If it ever leaks, revoke it on GitHub
  (Fine-grained tokens → the token → Revoke), make a new one and replace the
  secret.
- The Worker's address is public, so anyone could send it files. It limits
  the damage: only `complete/`, `progress/`, `quit/`; only `.json` names made
  of letters, digits, `_ . -`; only files whose `study` matches; at most 10 MB;
  and it **never overwrites** an existing file. Junk files can still be
  added; the analysis skips files that are not valid study files, and you can
  delete them.
- With `ALLOWED_ORIGINS` set, other websites cannot make a visitor's browser
  upload to your Worker.

## How it works (for whoever maintains it)

The study's protocol is in `receivers/README.md`, section 1, of the study
folder. The Worker:

1. reads `study`, `upload.folder` and `upload.file_name` from the start of the
   body (the full body is only parsed if they are not found there);
2. checks them, then calls GitHub's
   `PUT /repos/{owner}/{repo}/contents/{folder}/{file_name}` **without** a
   `sha`, which can only create a file. If it exists, GitHub refuses (422);
   the Worker confirms with a GET and replies **409**, which the browser reads
   as "already saved";
3. retries GitHub's own 409 (two commits at the same moment), 429 and 5xx up
   to 4 times. If it still fails it replies **503**, never 409, so the browser
   tries again instead of assuming the file is saved;
4. puts `Access-Control-Allow-Origin: *` on every reply.
