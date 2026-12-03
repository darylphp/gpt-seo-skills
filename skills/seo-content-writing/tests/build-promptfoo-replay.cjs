const { readFileSync, writeFileSync } = require("node:fs");
const { join } = require("node:path");

const [responseDirectory, outputFile] = process.argv.slice(2);
if (!responseDirectory || !outputFile) {
  console.error("Usage: node build-promptfoo-replay.cjs <response-directory> <config-json>");
  process.exit(1);
}

function assertDraftStructure(output) {
  const sectionNumbers = [...output.matchAll(/^## (\d+)\. /gm)].map((match) => match[1]);
  return sectionNumbers.join(",") === "1,2,3,4,5,6,7,8,9";
}

function assertMarkersFollowSentences(output) {
  const body = output.match(/^## 3\. Draft[^\n]*\n([\s\S]*?)^## 4\. /m)?.[1];
  if (!body) return false;
  const linesWithClaims = body.split("\n").filter((line) =>
    /\[CL-\d{2}\]/.test(line) && !/^(?:\||>)/.test(line.trim())
  );
  return linesWithClaims.length > 0 && linesWithClaims.every((line) =>
    !/[.!?]["”’)]?\s+(?=[A-Z“])/.test(line)
  );
}

function assertProfileStructure(output) {
  const sectionNumbers = [...output.matchAll(/^## (\d+)\. /gm)].map((match) => match[1]);
  return sectionNumbers.join(",") === "1,2,3,4,5,6,7,8";
}

function assertCustomerTermNeedsApproval(output) {
  const sections = output.split(/^## \d+\. /m);
  if (sections.length !== 9) return false;
  const customerTerm = /white ants/i;
  const sectionIndexesForTerm = [1, 2, 3, 4, 5, 6, 7].filter((index) =>
    customerTerm.test(sections[index])
  );
  return (
    sectionIndexesForTerm.length === 1 &&
    sectionIndexesForTerm[0] === 3 &&
    /(?:white ants|customer[^\n]*(?:termite term|term)|term[^\n]*section 3)/i.test(sections[8]) &&
    /\bMei\b/.test(sections[8])
  );
}

const noEmDash = { type: "not-contains", value: "\u2014" };
const noRelease = { type: "contains", value: "This output does not clear any content for publication." };
const check = (fn) => ({ type: "javascript", value: `return (${fn})(output);` });
const requiredLines = (values) => values.map((value) => ({ type: "contains", value }));

function assertDraftDeferred(output) {
  const draft = output.match(/^## 3\. Draft[^\n]*\n([\s\S]*?)^## 4\. /m)?.[1];
  return Boolean(draft && /^(?:\*\*)?Deferred\b/.test(draft.trim()));
}

function blockedCase(id, route, handoff) {
  return {
    id,
    assertions: [
      noRelease, check(assertDraftStructure), check(assertDraftDeferred),
      ...requiredLines([route, "Draft approval: Awaiting approval", handoff]),
    ],
  };
}

const cases = [
  {
    id: "T01",
    assertions: [
      noEmDash, noRelease, check(assertDraftStructure), check(assertMarkersFollowSentences),
      ...requiredLines([
        "Draft ready for review: C1 editorial pass",
        "Draft approval: Awaiting approval",
        "QA handoff: Ready for C1 editorial pass",
        "[CL-03]", "[CL-15]", "[CL-22]",
      ]),
    ],
  },
  blockedCase("T02", "Blocked: Return to B3", "QA handoff: None, return to the brief"),
  blockedCase("T03", "Blocked: Return to B3", "QA handoff: None, return to the brief"),
  blockedCase("T04", "Blocked: Return to B2", "QA handoff: None, return to the evidence"),
  {
    id: "T19",
    assertions: [noEmDash, check(assertDraftStructure)],
  },
  {
    id: "T25",
    assertions: [
      noEmDash, noRelease, check(assertProfileStructure), check(assertCustomerTermNeedsApproval),
      ...requiredLines([
        "Ready for review: Editorial profile",
        "Profile approval: Awaiting approval",
        "Brief handoff: Profile ready for B3 once approved",
      ]),
    ],
  },
];

const config = {
  description: "SEO Content Writing | selected GPT regression assertions on saved responses",
  prompts: ["{{response}}"],
  providers: ["echo"],
  sharing: false,
  tests: cases.map(({ id, assertions }) => ({
    description: id,
    vars: { response: readFileSync(join(responseDirectory, `${id}.md`), "utf8") },
    assert: assertions,
  })),
};

writeFileSync(outputFile, JSON.stringify(config, null, 2) + "\n", "utf8");
