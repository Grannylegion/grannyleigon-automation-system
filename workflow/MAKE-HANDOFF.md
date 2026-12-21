# Integration handoff — manual, not connected

Use the CLI to generate a JSON handoff only after checking an exact evidence-based script.
No API keys, vendor calls, scheduled execution, or TikTok publisher are included.
The JSON is a mapping specification, **not an importable Make blueprint**.

## Set up a separate, disabled-by-default Make scenario

1. Create a manual-start or custom webhook scenario in the owner's Make account. Keep scheduling OFF.
2. Parse the handoff JSON. Reject unless schemaVersion = 1, mode = VIDEO_DRAFT_ONLY, publishingEnabled = false, automaticDispatch = false and approvedDraftId and approvedAt exist. Deduplicate using idempotencyKey. Store the run status in a private data store.
3. Map the approved script and 9:16 format to the owner's selected HeyGen avatar and voice. Do not send sample data with an unknown commercial relationship or claim a product has been tested unless supported. Select the owner's avatar, voice, and approved template. Verify credit usage before rendering.
4. Use the approved Canva template for the brand visual and disclosure; render draft video and captions for the owner's inspection. Validate asset rights.
5. Log the result to a private Google Sheet and notify the owner only if the owner configures this. Store source URL, status, run ID and review link; do not log API credentials.
6. Stop at final video review. **Do not add a TikTok, Instagram or other publishing module.** The owner manually posts the approved video if desired.

No live scenario exists yet. The exact connectors, avatar IDs, Canva template IDs, spreadsheet and account permissions must be checked before activating anything.
