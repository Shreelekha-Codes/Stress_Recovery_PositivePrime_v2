# Stress Recovery, Positive Prime: version 2 (make changes to recievers to change data dump)

The same experiment as `stress_recovery_Positive Prime`, with one change:
**participant data is saved in a private GitHub repo** through a Cloudflare
Worker, instead of Power Automate / Azure.

**The experiment code itself is unchanged.** This folder only holds the new
receiver. Copy everything else from the original folder.

## What is in this folder

```
stress_recovery_PositivePrime2/
├── README.md                          this file
└── receivers/
    └── cloudflare_github/
        ├── README.md                  step-by-step setup  ← start here
        ├── worker.js                  the receiver (paste into Cloudflare)
        ├── test_upload.mjs            checks the receiver once it is deployed
        └── wrangler.toml              only for command-line deployment
```

## Putting the full study together

1. Copy these from `stress_recovery_Positive Prime` into this folder,
   keeping the structure:

   | Copy | Needed for |
   |---|---|
   | `index.html`, `css/`, `js/`, `images/` | the study itself (the website) |
   | `debug.html` | testing (don't publish it if you don't want it public) |
   | `analysis/`, `docs/`, `tools/` | analysis, data format, image manifest tool |
   | `receivers/README.md`, `receivers/local_test_server.js` | the upload protocol, local piloting |

   Don't overwrite `receivers/cloudflare_github/`. You don't need
   `receivers/azure_function/` or `legacy/`.

2. Set up the receiver: follow `receivers/cloudflare_github/README.md`
   (private data repo → GitHub token → Cloudflare Worker → test).

3. Make the **one** change in `js/config.js`: put the Worker's address in
   `UPLOAD_URL`.

   ```js
   DATA: {
     UPLOAD_URL: "https://stress-recovery-upload.<your-subdomain>.workers.dev",
     UPLOAD_PROGRESS: true,   // false = no progress files (see the receiver README, "Limits")
     ...
   ```

   While you're in `config.js`, check `RESEARCHER_CONTACT`. It is shown to
   participants if an upload fails, so it should include an email address.

4. Publish the study (only the website files: `index.html`, `css/`, `js/`,
   `images/`) and run a pilot with `?pilot=1&quick=1`.

## What stays the same

- The study flow, tasks, texts, timings and image conditions.
- The data file format (`docs/DATA_FORMAT.md`) and the folders
  `complete/`, `progress/`, `quit/`.
- If an upload fails, participants still get the **Download data file**
  button at the end.
- The analysis: point `analysis/analyze.py` at the cloned data repo.
