# GPT SEO Skills

Evidence-led SEO workflows in development for ChatGPT and Codex. Each skill states the inputs it needs, what it won't do, and where a person has to review or approve the work. A GitHub draft is source for review. It is not an installed skill or a tested release.

This repository holds the only maintained copy of each skill.

## Skills

No skill has been released yet. Each one is an open draft pull request until it is reviewed and merged.

| Skill | Draft | Checks recorded |
| --- | --- | --- |
| SEO Content Brief | [PR #1](https://github.com/darylphp/gpt-seo-skills/pull/1) | Manual package review and forward checks, 6 Nov 2026 |
| Local SEO Audit | [PR #2](https://github.com/darylphp/gpt-seo-skills/pull/2) | Package checks pass. Three direct-file scenarios pass after one rule fix, 27 Nov 2026 |
| SEO Content Evidence | [PR #3](https://github.com/darylphp/gpt-seo-skills/pull/3) | Package checks pass. No behaviour case run |
| Schema Markup | [PR #4](https://github.com/darylphp/gpt-seo-skills/pull/4) | Package checks pass. No behaviour case run |
| SEO Content Writing | [PR #5](https://github.com/darylphp/gpt-seo-skills/pull/5) | Package checks pass. All 27 direct-file cases pass, with a Promptfoo replay of the saved responses, 8 Dec 2026 |
| AI Search Visibility | [PR #6](https://github.com/darylphp/gpt-seo-skills/pull/6) | Package checks pass. No behaviour case run |
| SEO Content QA | [PR #7](https://github.com/darylphp/gpt-seo-skills/pull/7) | Package checks pass. No behaviour case run |

No skill has been installed and tested through a ChatGPT upload or Codex skill discovery yet.

## How test states are recorded

Each skill's `tests/acceptance-tests.md` keeps these states apart:

- **Package checks:** `tests/check-package.py` validates the files, links, source IDs, example structure and runtime ZIP layout. It makes no model calls.
- **Direct-file runs:** a model is given the runtime files and a synthetic input in a fresh session. The response is saved word for word.
- **Saved-response replay:** Promptfoo re-scores saved responses with the Echo provider and local assertions. It makes no model calls.
- **Installed use:** the skill is uploaded to ChatGPT or placed where Codex discovers it, then selected and run. This is the only state that shows the skill works as installed.

## Using a draft

Each skill's `platforms/chatgpt.md` covers ChatGPT upload and Codex placement. Upload only `SKILL.md` and `references/`, inside a folder named after the skill. Keep examples, tests and package documentation out of the upload.

The examples are synthetic. No client records, credentials or real business results are included.

[Skill pages and current status on darylph.com](https://darylph.com/skills/)
