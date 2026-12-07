# Credentialing Hub

A one-stop reference for credentialing clinicians across states and payers for a
telehealth medical group running three entities and five payer contracts.

**Pick a state** and you immediately see where to go for all five payers at
once — the portal, in one line, per payer. **Click a payer** for the full route:
a route map showing the shape of the process, then the steps.

The detail is there when you want it and folded away when you don't. Prereqs and
the telehealth scenarios sit behind disclosures, because they're the same every
time and don't need re-reading.

The second tab, **Clinician tracker**, turns that lookup into a work queue: one
clinician, every state they're licensed in, every payer, in a single grid.

## What's in it

- **51 states + DC**, each mapped to its Medicare Administrative Contractor (MAC)
  and jurisdiction, its Blue Cross Blue Shield plan, and its UnitedHealthcare
  onboarding platform.
- **Five payers**: Medicare, Aetna, Cigna, UnitedHealthcare, Anthem/BCBS.
- **Two tracks per combination**: adding a clinician to an existing group
  contract, versus standing a brand new state up from scratch.
- **Entity routing** — California work goes to MG of California, New Jersey and
  New York to MG of New Jersey, everything else to MG PA.
- **State-specific blockers**, including the Nevada physical-location problem and
  the states where Medicare or BCBS is split between multiple contractors.
- **Medicare telehealth enrollment rules** — the four scenarios, which form each
  one needs, and the rule that decides whether a new state enrollment is needed
  at all.
- **State-mandated credentialing applications** — the states that designate CAQH
  by law, the ones that mandate their own form, and Washington's move off
  ProviderSource.
- **Route maps** — a hand-drawn SVG per payer showing the actual shape of the
  process. Medicare's branches, because the thing people get wrong is that the
  group track and the clinician track must *both* exist before benefits can be
  reassigned. The commercial payers are linear pipelines.
- **Clinician tracker** — a state × payer grid per clinician. Click a cell to move
  it through Not started → In progress → Submitted → Approved → Blocked → Not
  needed. Click a state to jump straight to its route.
- **Export** — print/save as PDF, copy the checklist, or download it as Markdown.
  The export leads with "GO TO" and preserves ticked items. The tracker exports
  CSV (one row per state × payer, with the portal and status) for pasting into a
  spreadsheet.

## The home-state rule

The tracker asks for a clinician's **home state** — where they physically sit —
and it matters more than it looks. Medicare enrollment follows where the
clinician or the group is physically located, not where the patient lives. So for
every state a clinician is licensed in but doesn't sit in, the Medicare cell is
flagged with a dashed border and a **?**: that enrollment is probably
unnecessary, and worth confirming before any work goes into it.

On a 50-state roster that's the difference between a handful of Medicare
enrollments and dozens of them.

## Where the tracker data lives

In `localStorage`, in that one browser. It is never uploaded, and it is not in
this repo. That also means:

- Clearing site data wipes it. Use **Back up (JSON)** first.
- It doesn't follow you between machines or browsers — move it with Back up and
  **Restore**.
- Keep it to names, NPIs (which are public, from the NPPES registry) and status.
  No patient data, no SSNs, no credentials.

## Who else has to act

Credentialing stalls on other people far more often than on paperwork. Any step
you cannot finish on your own is flagged with a signature mark:

> ✍️ ***You cannot finish this one alone — the clinician has to act: they must
> ACCEPT the connection request — nothing downstream works until they do.***

Each route also opens with a summary of everyone it depends on and how many
steps each of them blocks, so the asks can go out together rather than one at a
time. The people are:

| Who | Typical asks |
|---|---|
| **The clinician** | CAQH attestation, accepting the CMS I&A connection, DEA certificate, CV, licence copy, e-signing as practitioner |
| **The Authorized Official** | The PC's owner or a delegated official — signs the CMS-855B, the CMS-460, and e-signs the reassignment |
| **Whoever signs for the entity** | The W-9 and the payer contracts coming back for signature |
| **Whoever holds the policy or bank details** | Malpractice certificate, and the bank details for the CMS-588 EFT |
| **An Availity administrator** | Granting the Provider Enrollment role — without it the menu item is simply invisible |

One worth noticing: if a virtual-only group lists a clinician's **home address**
as its Medicare practice location, that needs the clinician's agreement first.
It is their home.

The flags carry into the exports as `>> NEEDS THE CLINICIAN: ...` lines.

## Confidence tags

Every step carries a tag so you know how much weight to put on it:

| Tag | Meaning |
|---|---|
| **Verified** | Checked against the payer's own site or CMS. A link is included. |
| **From our videos** | Taken from the team's own walkthroughs and the credentialing voice note. |
| **Confirm** | General process. Verify with the payer before relying on it. |

The tags exist because payer processes genuinely conflict between sources —
several third-party guides contradict the payers' own pages. Where that happened,
the payer's own page won and the step is tagged Verified; where no authoritative
source existed, the step is tagged Confirm rather than guessed at.

## Running it locally

It's static. Any web server works:

```bash
python3 -m http.server 4178 --directory credentialing-hub
```

Then open http://localhost:4178.

## Deploying to Vercel

1. Push `index.html`, `data.js` and `vercel.json` to the **root** of a GitHub repo.
2. In Vercel, import the repo. No build command, no framework preset — it's
   static. Output directory is the repo root.
3. Deploy.

## About the password

The gate is client-side. The password lives in `index.html` and anyone who views
source can read it. It keeps out a casual passer-by; it is **not** real security,
and this tool should not hold patient data or live credentials.

If you need the page genuinely protected, use Vercel's own Password Protection
(Project → Settings → Deployment Protection), which enforces the password at the
edge before any HTML is served. Turn that on and you can delete the gate here.

## Updating the data

Everything lives in `data.js`:

- `STATES` — one row per state: MAC, jurisdiction, Blue plan, UHC platform, and
  an optional `note` that renders as a warning callout.
- `ENTITIES` / `entityFor()` — the three-entity routing rule.
- `MACS` — contractor names and portal URLs.
- `PREREQS` — the universal "before you start" list.
- `TELEHEALTH` — the Medicare telehealth scenarios.
- `STATE_CRED_APP` — states that mandate a particular credentialing form.

`tracker.js` holds the clinician tracker — the roster model, the grid, and the
CSV/JSON exports. `ROSTER_KEY` names the localStorage key; `STATUSES` and `CYCLE`
define the cell states and the order clicking moves through them.

`diagrams.js` holds the route maps (`routeMap`) and the one-line portal answers
(`portalLine`). The diagrams are hand-authored inline SVG — no library.
- `medicareSteps` / `aetnaSteps` / `cignaSteps` / `uhcSteps` / `anthemSteps` —
  the per-payer routes. Each returns an array of
  `{ t: title, d: detail, c: confidence, link, linkLabel }`.

Adding a state-specific warning is a one-line change — add `note:` to that state.

## Payer marks

The payer tiles use each payer's brand colour with their initials rather than
their actual logos, to avoid shipping trademarked artwork. If you'd rather have
real logos, drop the SVGs in and swap the `.logo` div for an `<img>`.
