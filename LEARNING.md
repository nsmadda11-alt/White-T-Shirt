# Conversation evidence

AI-drafted task evidence, not a transcript or grade. This file may be public: review, correct or remove excerpts before commit/push. Use short actual quotes or labeled paraphrases and disclose help. Approval alone is not an explanation; leave missing evidence pending.

- **Feature:** Review 4 — Improve — T-shirt
- **Date:** 2026-12-10
- **Conversation context available:** Current task request; earlier learning contributions are not reconstructed here.
- **Review status:** Learner confirmed the code/test summary; the full record is not approved for publication.

## Student contributions

| Checkpoint                                   | Actual student words or labeled paraphrase                                                                                                                                    | Assistance supplied                                                              | Evidence or gap                                                                                                            |
| -------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------- |
| Choice and reason                            | Selected `index.html` / Version A as the launch version; no reason was supplied in this exchange. Later asked that rationale and classmate notes reflect actual observations. | No hint supplied.                                                                | Selection recorded in [SPEC.md](SPEC.md) and [build-ab.html](public/build-ab.html); reason and classmate evidence pending. |
| Prediction or visitor benefit                | Not yet evidenced.                                                                                                                                                            | AI added labels and a four-step visual guide.                                    | No learner explanation of audience effect was provided.                                                                    |
| Interpretation of one actual test            | After the test was shown, explained it catches an order lost or a reference/total changed after reload in either version.                                                     | AI showed the passing test input and result, then asked what bug it would catch. | See [browser tests](tests/browser/studio.spec.js).                                                                         |
| Browser observation and keep/revise decision | No classmate observation or learner browser report was provided.                                                                                                              | AI inspected desktop and 375 × 812 renders.                                      | Automated render checks are not classmate or learner observations.                                                         |

## AI work and evidence links

- **Work performed by AI:** Clarified Version A's offer and controls, added four visual steps, updated the Improve record and persistence assertions.
- **SPEC, issue/PR, actual checks and artifacts:** [SPEC.md](SPEC.md), [Build A/B + Improve record](public/build-ab.html), [browser tests](tests/browser/studio.spec.js); `npm run check` passed (7 server and 20 Chromium tests). Branch: `feature/IMPROVE-001`; no issue or PR was created.

**Next step:** Collect real uncoached classmate observations, then review this summary with the learner before publishing it.
