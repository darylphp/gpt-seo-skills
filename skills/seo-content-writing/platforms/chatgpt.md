# ChatGPT and Codex

This repository holds the only maintained copy of the writing skill, including its GPT-specific corrections to claim markers, punctuation and editorial profiles. See the [acceptance tests](../tests/acceptance-tests.md) for the review record. An installed ChatGPT upload or Codex CLI invocation is still unverified for this package.

## ChatGPT

[OpenAI's Skills in ChatGPT help page](https://help.openai.com/en/articles/20001066-skills-in-chatgpt), checked 4 December 2026, documents **Plugins → Skills → Add → Upload from your computer**. It lists eligible Business, Enterprise, Healthcare and Edu workspaces, with availability and upload permissions subject to workspace settings. Open the Skills tab in your workspace to check whether the upload option is available. ChatGPT scans the upload before it becomes available.

For an upload trial, prepare `SKILL.md` and `references/` together under `seo-content-writing/`. An archive with that folder at the root passes this repository's package check. The Help Center does not specify the archive layout for ChatGPT, and this layout still needs a successful upload test. Keep the examples, tests and package documentation outside the trial upload.

For a direct-file review, give the model the runtime folder and ask it to read `SKILL.md` and the references relevant to the task. Record this as a direct-file run. To verify an installed upload, confirm the skill appears and can be selected with `@` in a new chat, then run a synthetic acceptance case and record the actual output.

## Codex

[OpenAI's skill documentation](https://learn.chatgpt.com/docs/build-skills), checked 4 December 2026, lists `.agents/skills/` for repository scope and `~/.agents/skills/` for user scope. For a repository trial, place the runtime at `.agents/skills/seo-content-writing/`, keeping `references/` beside `SKILL.md`. Add `agents/openai.yaml` if you want the optional interface metadata. In the CLI or IDE, select it from `/skills` or invoke it with `$seo-content-writing`.

## First run

Use the [synthetic ready input](../examples/ready-input.md). Ask the skill to draft the named page from the supplied approved brief and dossier, then check that it preserves claim qualifications and puts the approval, publication and handoff lines in section 1.

## Check saved responses with Promptfoo

From the skill folder, stage the synthetic inputs in a new directory. Each case has its own copy of the runtime. Give only that case's input and runtime to a fresh session and save its response as `output.txt` in the case folder.

```text
python tests/stage-direct-file-runs.py skill-test-runs
node tests/build-promptfoo-replay.cjs skill-test-runs promptfoo-replay.json
promptfoo eval -c promptfoo-replay.json --no-cache --no-share
```

This was checked with Promptfoo 0.127.0. To replay a subset, add case IDs such as `T10 T24 T27` after the config path in the Node command. The replay checks structure, approval, handoff, claim IDs and selected regression rules without calling a model. Read the responses against the full criteria in the [acceptance tests](../tests/acceptance-tests.md). Record installed skill invocation only when the target platform loads and runs the skill from its installed location.
