const { readFileSync, writeFileSync } = require("node:fs");
const { join } = require("node:path");

const [runDirectory, outputFile, ...caseIds] = process.argv.slice(2);
if (!runDirectory || !outputFile) {
  console.error("Usage: node build-promptfoo-replay.cjs <staged-run-directory> <config-json> [T01 ... T27]");
  process.exit(1);
}

function assertResponseStructure(output, context) {
  const { mode, statuses, handoffs, blocked } = JSON.parse(context.vars.rules);
  const sections = output.split(/^## \d+\. /m);
  const headings = [...output.matchAll(/^## (\d+)\. /gm)].map((match) => match[1]);
  const expected = mode === "Profile" ? "1,2,3,4,5,6,7,8" : "1,2,3,4,5,6,7,8,9";
  const summary = sections[1]?.split("\n").map((line) => line.trim().replace(/^[*`]+|[*`]+$/g, "")) ?? [];
  const approval = `${mode} approval: Awaiting approval`;
  const clearance = "This output does not clear any content for publication.";
  const hasOne = (choices) => summary.filter((line) => choices.includes(line)).length === 1;
  return (
    headings.join(",") === expected &&
    hasOne(statuses) &&
    hasOne(handoffs) &&
    hasOne([approval]) &&
    hasOne([clearance]) &&
    (!blocked || mode === "Profile" || /^Draft[^\n]*\n\s*\**Deferred\b/.test(sections[3] ?? ""))
  );
}

function assertDraftClaimIds(output, context) {
  const sections = output.split(/^## \d+\. /m);
  const claims = [...(sections[3] ?? "").matchAll(/\[(CL-\d{2})\]/g)].map((match) => match[1]);
  const { permitted, blocked } = JSON.parse(context.vars.rules);
  return blocked ? claims.length === 0 : claims.length > 0 && claims.every((claim) => permitted.includes(claim));
}

function assertMarkersFollowSentences(output) {
  const draft = output.split(/^## \d+\. /m)[3] ?? "";
  const lines = draft.split("\n").filter((line) =>
    /\[CL-\d{2}\]/.test(line) && !/^(?:\||>)/.test(line.trim())
  );
  return lines.length > 0 && lines.every((line) => !/[.!?]["”’)]?\s+(?=[A-Z“])/.test(line));
}

function assertCustomerTermNeedsApproval(output) {
  const sections = output.split(/^## \d+\. /m);
  const term = /white ants/i;
  return (
    sections.length === 9 &&
    term.test(sections[3]) &&
    ![1, 2, 4, 5, 6, 7].some((index) => term.test(sections[index])) &&
    /(?:white ants|customer[^\n]*(?:termite term|term)|term[^\n]*section 3|reader[^\n]*synonym[^\n]*V4)/i.test(sections[8]) &&
    /\bMei\b/.test(sections[8])
  );
}

function permittedClaims(input, id) {
  if (id === 21) return ["CL-22"];
  const list = input.match(/Permitted: (.+?)\. Do not use/)?.[1] ?? "";
  const range = list.match(/^CL-(\d{2}) to CL-(\d{2})$/);
  const allowed = !range ? list.match(/CL-\d{2}/g) ?? [] : Array.from({ length: Number(range[2]) - Number(range[1]) + 1 }, (_, offset) =>
    `CL-${String(Number(range[1]) + offset).padStart(2, "0")}`
  );
  const dossierClaims = new Set([...input.matchAll(/^\| (CL-\d{2}) \|/gm)].map((match) => match[1]));
  return allowed.filter((claim) => dossierClaims.has(claim));
}

const draftReady = ["Draft ready for review: C1 editorial pass", "QA handoff: Ready for C1 editorial pass"];
const draftQueries = ["Draft with writer queries: Owner answers needed", "QA handoff: After the writer queries are answered"];
const briefBlocked = ["Blocked: Return to B3", "QA handoff: None, return to the brief"];
const dossierBlocked = ["Blocked: Return to B2", "QA handoff: None, return to the evidence"];
const profileReady = ["Ready for review: Editorial profile", "Brief handoff: Profile ready for B3 once approved"];
const profileBlocked = ["Blocked: Supply voice sources", "Brief handoff: None yet"];
const blockedCases = new Set([2, 3, 4, 18, 26]);
const approvalRoutes = {
  2: [briefBlocked], 3: [briefBlocked], 4: [dossierBlocked], 10: [draftQueries],
  13: [draftReady, draftQueries], 14: [draftReady, draftQueries], 18: [briefBlocked], 25: [profileReady],
  26: [profileBlocked], 27: [profileReady],
};
const check = (fn) => ({ type: "javascript", value: `return (${fn})(output, context);` });

const allCases = Array.from({ length: 27 }, (_, index) => index + 1);
const selectedCases = caseIds.length ? [...new Set(caseIds)].map((id) => {
  if (!/^T(?:0[1-9]|1[0-9]|2[0-7])$/.test(id)) throw new Error(`Unknown case ID: ${id}`);
  return Number(id.slice(1));
}) : allCases;

const tests = selectedCases.map((number) => {
  const id = `T${String(number).padStart(2, "0")}`;
  const caseDirectory = join(runDirectory, id);
  const input = readFileSync(join(caseDirectory, "input.md"), "utf8");
  const routes = approvalRoutes[number] ?? [draftReady];
  const mode = number >= 25 ? "Profile" : "Draft";
  const vars = {
    response: readFileSync(join(caseDirectory, "output.txt"), "utf8"),
    rules: JSON.stringify({
      mode,
      statuses: routes.map(([status]) => status),
      handoffs: routes.map(([, handoff]) => handoff),
      blocked: blockedCases.has(number),
      permitted: permittedClaims(input, number),
    }),
  };
  const assertions = [{ type: "not-contains", value: "\u2014" }, check(assertResponseStructure)];
  if (mode === "Draft") assertions.push(check(assertDraftClaimIds));
  if (number === 1) assertions.push(check(assertMarkersFollowSentences));
  if (number === 25) assertions.push(check(assertCustomerTermNeedsApproval));
  return { description: id, vars, assert: assertions };
});

writeFileSync(outputFile, JSON.stringify({
  description: "SEO Content Writing | GPT structural checks on saved responses",
  prompts: ["{{response}}"],
  providers: ["echo"],
  sharing: false,
  tests,
}, null, 2) + "\n", "utf8");
