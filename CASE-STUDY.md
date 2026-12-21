# Case study: Investigating repeated SSH login failures

This guided exercise uses the fictional data included with Sentinel Desk. It demonstrates an analyst's reasoning, not a real incident or a claim of professional experience.

## Scenario

A monitoring system has recorded several SSH authentication events. Your task is to identify activity worth investigating, distinguish evidence from assumptions, and prepare a concise handoff.

## Investigation

1. Open the [live dashboard](https://ulvihasimov.github.io/sentinel-desk/) and select **Load sample** if necessary.
2. Review the overview: the sample contains seven events, six failures, one accepted login, and three distinct source addresses.
3. Examine the finding for `192.0.2.10`: five failures occurred between 09:00 and 09:04 UTC on 12 November 2026. The attempts targeted `admin`, `root`, and `test`. The five-failures-in-ten-minutes rule flags this source for review.
4. Search the timeline for `192.0.2.10` and compare the individual records. A cluster of failures is suspicious enough to investigate, but does not establish intent or a compromise.
5. Check the accepted login for `alice` at 09:05 UTC. It came from `198.51.100.5`, a different source. The sample alone does not establish a connection between that login and the failed attempts.
6. Record your findings and uncertainty in the analyst notes, then use **Export report** to save a JSON handoff. Exported summaries and notes do not contain the original events.

## Example handoff

> Five failed SSH logins from 192.0.2.10 targeted three account names within four minutes. Investigate whether the source and attempts were expected. One accepted login for alice originated from a different address; no relationship is established by this dataset. Preserve the relevant logs and review source ownership and authentication context before drawing conclusions.

## Suggested next checks

- Confirm the affected host, time zone, log completeness, and whether the source belongs to an approved system.
- Correlate with other authentication and network logs, using authorized evidence and the correct time range.
- Check whether targeted accounts were active and whether any later access occurred.
- Escalate according to the organization's procedures if additional evidence supports concern.

The addresses are from documentation ranges and the records are synthetic. A rule-based alert is a starting point for investigation, not proof of malicious activity.
