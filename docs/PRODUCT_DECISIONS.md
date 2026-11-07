# PawNotice: launch decisions and validation plan

Reviewed: 4 November 2026. These are product decisions and test hypotheses, not evidence of market fit.

## What the product promises

Create a clear lost/found poster or reunited card from a real photo, then print or save files and captions for a local community. No account required. Photos and drafts remain in the browser. The tool does not find pets, broadcast alerts, search shelter databases or prepare personal Facebook/Instagram web posts.

## Implemented priorities

- One print/export panel: PDF and Print first; PNG, ZIP and contact QR in optional controls.
- One social image format selector and explicit Save image action; no duplicated poster share panel or square/story download buttons.
- Native sharing is shown only when the browser exposes the required APIs. The receiving app controls caption acceptance; cancellation and errors never trigger downloads.
- Optional crop controls, ten existing designs with print/social guidance, and a white-page black-and-white print mode. Social outputs retain the selected colour design.
- English-only interface, poster headings/instructions and captions. No language selector, translation runtime or bundled language font. Old language preferences are discarded when reading drafts/backups; pet details are preserved.
- Basic photo-size, heavy zoom and text-length hints, plus a manual preflight checklist. These do not detect pet faces, assess blur or prove distance readability.
- Separate lost, found and reunited checklists; dog/cat-specific first search step; source links and explicit regional limits.
- Next steps for distribution, contact safety reminders and an optional hosted feedback form.
- Up to six browser-local saved draft copies, with confirmation before replacing the editor or removing a copy. Backups remain important; this is not cloud sync.
- Public statistics remain public but count download actions, not unique people, distributed notices, physical prints or recovered pets.

## Do not build without evidence

More designs, paid consumer subscriptions, public pet profiles, public sighting submissions, cloud/team accounts, automated alerts and AI image matching. Public content introduces moderation, consent, location privacy, deletion and abuse-handling responsibilities. Design an appropriate backend only if a pilot identifies a need.

Do not generate or materially change identifying pet features with AI. Do not claim a recovery rate from download counts.

## Small pilot

Recruit 5 pet owners, 5 rescue volunteers and 2–3 clinics/organisations. Use fictional or consented data, not a live emergency as a usability exercise. Ask what they did last time before demonstrating the product.

Have participants create equivalent files with PawNotice and a familiar alternative; alternate the starting order. Record assistance needed, time to a usable file, missing/wrong information, export errors, readability and whether the participant can complete their intended print/share step. Ask why they preferred one method. Record only data the participant consents to share; keep pet contact details out of research logs.

Initial working target: 8/10 participants finish without help. This is an internal target, not an industry benchmark. Small-sample results diagnose friction; they do not estimate the entire market or establish recovery impact.

## Feedback and measurement

The hosted Tally form already asks whether files could be created, what went wrong, and an optional reply email. Do not automatically transmit the draft, image or contact details. Additional completion/time/outcome measurement is a proposal, not new hidden analytics. A self-reported reunion would not establish that PawNotice caused it.

Prioritise repeated use by volunteers and clinics over daily consumer retention. Before monetisation, test institutional branding/multi-notice workflow demand. Keep essential downloads free while testing. Sponsorship/donations would require clear disclosure and a deliberate payment setup; none has been added.

## Manual release checks

- Compare full-size colour and monochrome PDF/PNG outputs on A4 and Letter; test a physical printer before claiming printer coverage.
- Test long names and contact details, found notices with no name, and reunited output with no old contact/location data.
- Test Windows/Brave download/copy and at least Android Chrome and iOS Safari file sharing. Do not equate simulated desktop widths with device testing.
- Verify local-copy save/load, cancellation and persistence after reload, and browser-data deletion. Backups export the current draft, not the entire copy library.
- Check final domain, production counter configuration and privacy claims before deployment.
