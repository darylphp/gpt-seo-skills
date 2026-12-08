# Changelog

## v0.1.0

Repository change, 8 December 2026:

- Removed the Claude setup notes. This repository is now the only maintained copy of the skill.


GPT acceptance review, 8 December 2026:

- Ported the specialist-review and editorial-profile fixes from `darylphp/claude-seo-skills` PR #9 and reused its writer-route fixtures.
- Clarified how to handle a local evidence gap. Added explicit handling for the source rationale when declining location, keyword-density or facet requests.
- Ran all 27 synthetic cases. The results include targeted reruns and a Promptfoo replay. Installed invocation remains pending.


GPT draft review, 4 December 2026:

- Verified the ChatGPT upload instructions and Codex skill locations against OpenAI documentation.
- Added the missing synthetic existing-page baseline to the ready example. Recorded five direct-file checks and two behaviour failures in the acceptance record.
- Tightened GPT instructions for claim markers, punctuation and reader terminology. Added a Promptfoo replay generator and recorded six follow-up responses in the acceptance record.


Unreleased first draft, 28 Nov 2026:

- Added the drafting workflow: draft mode for a full page or named sections from an approved brief and dossier, with an exact-revision approval check, a three-question limit and four statuses; six writer routes (W1 to W6) with what each draft must give the reader, the checks before each claim and the failures to avoid; a drafting method covering order, format, terms, gaps, placeholders, notes, deviations, links, assets, revisions and AI assistance; rules for carrying the nine claim statuses into copy with claim markers; and a 9-section draft output with an approval line and a QA handoff line.
- Added profile mode for the brand voice and editorial profile (stage A2): sources and their weight, readers' words, tone traits with sourced examples, terms, authorship, things to avoid, gaps, and an 8-section profile output with two statuses.
- Added a source register for the Google guidance the references paraphrase, keeping File 12's source IDs and the IDs the SEO Content Evidence Skill added, with two pages added for the ecommerce routes, check dates and the differences from the playbook.
- Added a synthetic ready draft that continues the SEO Content Evidence Skill's termite inspections example, a blocked case for an unapproved brief revision, a profile example, 27 acceptance cases, a package check script, Claude and ChatGPT and Codex setup notes, and optional Codex interface metadata.
- Package checks passed. No behaviour case has been run.
