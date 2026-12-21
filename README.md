# Granny and Buddy Product Automation System

Safe, dependency-free startup foundation. The original repository did not contain a runnable application. This repair includes an offline product-to-script and manual approval workflow. Product evidence must be entered by the operator; Make.com, HeyGen and Canva handoff data is generated locally, but the live services are not connected. It cannot publish or call external services.

## Run locally (Node.js 24 LTS)

```sh
npm ci --ignore-scripts
npm run build
npm test
npm start
```

Open http://127.0.0.1:3000/health or http://127.0.0.1:3000/. For a deliberately authorised hosting deployment, set the platform's supplied PORT and HOST=0.0.0.0. Never add API keys to this repository; use a private secret store.

The original index.js and misspelled nixpacks.tmol are preserved and intentionally not executed. The original versions of modified files are in repair-originals/. The legacy package dependency list is preserved there, but is not installed until real integrations are designed, reviewed and audited. Use the package's supported Node version and locked npm installation. Hosting deployment and external integrations remain untested and require approval.


## Approval-only draft workflow

1. Prepare an evidence-backed product JSON file, following the structure in `examples/demo-product.json`. The included example is fictional and intentionally cannot be approved until real evidence and the commercial relationship are supplied.
2. Run `mkdir -p drafts handoffs`.
3. Run `npm run workflow -- draft product.json drafts/draft.json`.
4. Review every claim and the exact script; confirm commercial relationship, visual rights, and limitations. When satisfied, personally run `npm run workflow -- approve drafts/draft.json drafts/approved.json "Reviewer name" --confirm`.
5. Run `npm run workflow -- export drafts/approved.json handoffs/video-prep.json`. The output describes a manual draft-only Make/HeyGen/Canva handoff. See `workflow/MAKE-HANDOFF.md`.
6. Final video approval and posting are separate manual actions. This repository contains no publishing capability.

Outputs are never overwritten; use new filenames for revisions. Approval binds the exact reviewed draft to a SHA-256 digest (local integrity check, not a digital signature or multi-user authentication). Keep draft files private and do not add live API credentials.
