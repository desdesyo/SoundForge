# SoundForge Error Intelligence

Persistent deployment/build error registry for the standalone SoundForge repository.

## Required failure lifecycle
1. Open the failed Actions run and inspect the complete failed job log, not only the summary.
2. Keep the original Actions log as the full evidence; store only redacted diagnostic excerpts and links here.
3. Match the error against `known-errors.json` before proposing a fix.
4. Record every failed run in append-only `incidents.jsonl`; do not overwrite or erase failed attempts.
5. Unknown errors remain `new-needs-research`; proposed fixes are hypotheses until tested.
6. Make a narrow change and run a regression/verification step.
7. Mark a record `verified-fixed` only after a successful run contains a successful test/regression/verify step.
8. A green build alone is not proof that Pages was deployed; verify the published URL and required assets.

## Automation
`.github/workflows/soundforge-error-registry.yml` listens for completed SoundForge Pages workflows. Failed runs are added to the registry automatically with run, commit, job, failing-step and log links. The original full logs remain available in GitHub Actions.

## Files
- `known-errors.json`: error patterns, status, diagnosis and verification evidence.
- `incidents.jsonl`: append-only run history; one incident per failed job/run.
- `README.md`: operating protocol.

The registry is native to SoundForge and has no runtime dependency on the game repository, Python, paid APIs or external services.
