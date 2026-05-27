#!/usr/bin/env node
import { readFileSync } from "fs";
import { validateSpecification } from "./validator.js";
import type { CraftSpecification } from "./types.js";

function usage(): void {
  console.log(`
craft-validate: CRAFT Evaluation Chain Compliance Validator

Usage:
  craft-validate --spec <path-to-spec.json> [--output text|json]

Options:
  --spec     Path to a CRAFT specification document (JSON)
  --output   Output format: "text" (default) or "json"
  --help     Show this help message

The validator checks a specification document against all six CRAFT
conditions and the adversarial gate requirement. It reports which
conditions pass, which have findings, and whether the specification
is capable of producing rejections under adversarial conditions.

CRAFT conditions checked:
  1. Decision Context Specification
  2. Ontology Specification
  3. Measurement Instrument Specification (including Requirement 3.5: adversarial robustness)
  4. Evaluation Criteria Specification
  5. Decision Logic Declaration
  6. Feedback Protocol

A specification is CRAFT-compliant when all six conditions pass and the
adversarial gate confirms the specification can produce rejections under
realistic adversarial inputs.
`);
}

function main(): void {
  const args = process.argv.slice(2);

  if (args.includes("--help") || args.length === 0) {
    usage();
    process.exit(0);
  }

  const specIndex = args.indexOf("--spec");
  if (specIndex === -1 || !args[specIndex + 1]) {
    console.error("Error: --spec <path> is required");
    usage();
    process.exit(1);
  }

  const specPath = args[specIndex + 1];
  const outputIndex = args.indexOf("--output");
  const outputFormat = outputIndex !== -1 ? args[outputIndex + 1] : "text";

  let spec: CraftSpecification;
  try {
    const raw = readFileSync(specPath, "utf-8");
    spec = JSON.parse(raw) as CraftSpecification;
  } catch (err) {
    console.error(`Error reading specification file: ${specPath}`);
    console.error(err instanceof Error ? err.message : String(err));
    process.exit(1);
  }

  const report = validateSpecification(spec);

  if (outputFormat === "json") {
    console.log(JSON.stringify(report, null, 2));
  } else {
    printTextReport(report);
  }

  process.exit(report.overall_status === "compliant" ? 0 : 1);
}

function printTextReport(report: ReturnType<typeof validateSpecification>): void {
  console.log(`\nCRAFT Compliance Report`);
  console.log(`=======================`);
  console.log(`Specification: ${report.specification_id}`);
  console.log(`Evaluated at:  ${report.evaluated_at}`);
  console.log(`Status:        ${report.overall_status.toUpperCase()}`);
  console.log(`Adversarial gate: ${report.adversarial_gate_result}`);
  console.log(``);

  for (const condition of report.conditions) {
    const icon = condition.status === "pass" ? "[PASS]" : condition.status === "fail" ? "[FAIL]" : "[INCOMPLETE]";
    console.log(`${icon} ${condition.condition}`);
    for (const finding of condition.findings) {
      console.log(`       - ${finding}`);
    }
  }

  console.log(``);
  console.log(`Summary: ${report.summary}`);
}

main();
