# Partner pages

`/partners/` and one page per partner at `/partners/<slug>/`, built by `node tools/blog/build.js`
from the JSON files in this folder (one file per partner, `<slug>.json`).

**This repository is public.** Don't commit a partner's page, name or logo here until that partner has
approved it in writing and the launch checks below are done. Keep unreleased pages in the private vault
and look at them with the preview command.

## Two kinds of partner

- `"kind": "integration"`: software connected to Forsured (listed under Integrations).
- `"kind": "joint"`: a separate product we sell together with Forsured (listed under Joint offers).
  The Joint offers section stays off `/partners/` until the first one is added here.

## Before a page goes live

1. The partner approved the page, its name and any logo in writing.
2. Integration: it works in a customer's account today, and product confirmed what it reads and writes.
   Joint offer: the page says plainly whether the two products connect.
3. No customer or prospect names, no pricing the partner hasn't agreed to.

Then add `<slug>.json`, run `node tools/blog/build.js`, and commit the built pages. Procore's card on the
hub comes from `EARLY` in `tools/partners/pages.js` and drops off once `procore.json` exists.

## Preview an unreleased page

    node tools/partners/pages.js --preview <folder with draft .json files> <output folder>
