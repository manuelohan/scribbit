# Scribbit bugs

One row per bug, numbered in order (BUG-001, BUG-002 ...). Both the human test (`QA/HUMAN-TEST.md`) and the deep QA run (`QA/DEEP-QA-REPORT.md`) add rows here; the fix run works from this file.

- **Severity:** S1 crash, data loss, privacy leak or a likely App Review rejection; S2 a feature does not work; S3 visible flaw with a workaround; S4 polish.
- **Source:** `human` (HUMAN-TEST line) or `deep-qa` (report section).
- **Evidence:** file in `QA/bugs/` (screenshot, recording or log), named after the bug number.
- **Status:** open, fixed (commit hash), won't fix (reason in DECISIONS.md), or can't reproduce.

| ID | Date | Sev | Source | Device / OS / lang | Steps | Expected | Actual | Evidence | Status |
|---|---|---|---|---|---|---|---|---|---|
