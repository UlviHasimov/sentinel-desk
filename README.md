# Sentinel Desk — SOC Workbench

An interactive, browser-based security operations learning project. Investigate fictional SSH authentication events, identify repeated failures and prepare an analyst handoff.

## Features

- Overview of events, failed and accepted sign-ins, and sources flagged.
- Explainable rule: five failures from one source within ten minutes. The first occurrence per source is shown; a finding is not proof of compromise.
- Search and filter the timeline, compare activity by source, and write analyst notes.
- Import up to 5,000 events in the documented JSON format; export a JSON handoff with counts, alerts and notes.
- Everything runs in the browser. The app does not upload imported data or use external dependencies. Avoid using sensitive production data without your organization's authorization.

## Try it locally

Download the repository and open `index.html` in a modern browser. No installation, build, server or network request is required. The sample dataset uses fictional accounts and documentation IP addresses.

## Import format

Choose **Import JSON** and select an array like [sample.json](sample.json). Each event must contain `timestamp` (ISO 8601 including a time zone), `source`, `user`, and `outcome` (`failed` or `accepted`). Maximum file size is 2 MB. The app normalizes timestamps to UTC and sorts events chronologically. Invalid files are rejected and the current dataset remains unchanged. Import and export are separate: exported handoffs contain summaries and notes, not the original events.

## Detection and limitations

The rule groups failures by the exact source string within a rolling ten-minute window. It does not correlate devices, validate source ownership, infer intent or prove compromise. One accepted event from another source is not automatically related. The sample is synthetic and this is a learning project, not a real incident or professional engagement. Inputs and downloaded handoffs may contain sensitive data; treat them accordingly.

## Tests

With Node.js 18 or newer: `node --test engine.test.js`. The application itself does not need Node.

## Related work

[SSH authentication triage lab](https://github.com/UlviHasimov/soc-investigation-lab) parses a narrow Linux syslog format and produces a related report.

## Live demo

[Open Sentinel Desk](https://ulvihasimov.github.io/sentinel-desk/) to explore the fictional sample in your browser.

![Sentinel Desk dashboard preview showing sample security activity](preview.jpg)
