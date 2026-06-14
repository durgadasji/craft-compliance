# craft-conformance

Conformance validator and JSON Schema for the CRAFT evaluation chain legibility standard.

**Version:** 0.2.0  
**License:** Apache 2.0  
**Author:** Durgadas

---

## What This Is

CRAFT (Chains Reveal Attested Falsifiable Truth) is a specification standard for evaluation chain legibility. It requires six conditions to hold simultaneously before any data pipeline can be considered reliable for decisions.

This repository contains:

- **`schemas/craft-specification-schema-v0.2.0.json`**: A JSON Schema defining the machine-readable format for CRAFT-conformant specification documents. Any specification document conforming to this schema can be programmatically validated. The v0.1.0 schema is retained for backwards compatibility.

- **`src/validator.ts`**: The conformance checking logic for all six CRAFT conditions and the adversarial gate requirement.

- **`src/index.ts`**: A command-line interface for running conformance checks against specification documents.

- **`src/types.ts`**: TypeScript type definitions mirroring the v0.2.0 JSON Schema.

---

## The Six CRAFT Conditions

1. **Decision Context Specification**: What decision does this evaluation chain support?
2. **Ontology Specification**: What does it claim to measure?
3. **Measurement Instrument Specification**: How is data collected, and does it satisfy adversarial robustness conditions? (Requirement 3.5 is the surface exploited by flash loan and price manipulation oracle attacks.)
4. **Evaluation Criteria Specification**: What thresholds determine acceptance or rejection, pre-specified before data collection?
5. **Decision Logic Declaration**: What does the output produce in consuming systems or downstream processes?
6. **Feedback Protocol**: When data proves wrong, how does that signal propagate back through every prior condition?

A data pipeline satisfying all six conditions is a CRAFT-conformant evaluation chain.

---

## Usage

```bash
npm install
npm run build
craft-validate --spec path/to/spec.json
craft-validate --spec path/to/spec.json --output json
```

---

## Schema

The JSON Schema at `schemas/craft-specification-schema-v0.1.0.json` is the machine-readable definition of a CRAFT-conformant specification document. It can be used independently of the validator for documentation, tooling integration, or deployment pipeline conformance checks.

---

## Relationship to CRAFT

This tooling derives from the CRAFT specification standard. The CRAFT specification is published separately. The Coordination Structural Integrity Suite (CSIS), from which CRAFT's precision requirements are derived, is published at [github.com/coordination-structural-integrity-suite/tools](https://github.com/coordination-structural-integrity-suite/tools) under Apache 2.0.

---

## License

Apache 2.0. See LICENSE file.
