import type {
  CraftSpecification,
  ComplianceReport,
  ConditionResult,
} from "./types.js";

export function validateSpecification(spec: CraftSpecification): ComplianceReport {
  const conditions: ConditionResult[] = [
    checkCondition1(spec),
    checkCondition2(spec),
    checkCondition3(spec),
    checkCondition4(spec),
    checkCondition5(spec),
    checkCondition6(spec),
  ];

  const adversarialGateResult = checkAdversarialGate(spec);
  const allPass = conditions.every((c) => c.status === "pass");
  const anyFail = conditions.some((c) => c.status === "fail");

  return {
    specification_id: spec.specification_id,
    evaluated_at: new Date().toISOString(),
    overall_status: allPass && adversarialGateResult === "pass"
      ? "compliant"
      : anyFail
      ? "non-compliant"
      : "incomplete",
    conditions,
    adversarial_gate_result: adversarialGateResult,
    summary: buildSummary(conditions, adversarialGateResult),
  };
}

function checkCondition1(spec: CraftSpecification): ConditionResult {
  const findings: string[] = [];
  const ctx = spec.condition_1_decision_context;

  if (!ctx.decision_statement?.trim()) {
    findings.push("Decision statement is absent or empty");
  }
  if (!ctx.consuming_contracts?.length) {
    findings.push("No consuming contracts declared");
  }
  if (!ctx.falsifiability_statement?.trim()) {
    findings.push("Falsifiability statement is absent: the decision context cannot be tested against reality");
  }
  if (!ctx.decision_requirements?.trim()) {
    findings.push("Decision requirements are absent");
  }

  return {
    condition: "Condition 1 (Decision Context Specification)",
    status: findings.length === 0 ? "pass" : "fail",
    findings,
  };
}

function checkCondition2(spec: CraftSpecification): ConditionResult {
  const findings: string[] = [];
  const onto = spec.condition_2_ontology;

  if (!onto.constructs?.length) {
    findings.push("No constructs defined in ontology");
  } else {
    for (const concept of onto.constructs) {
      if (!concept.operational_definition?.trim()) {
        findings.push(`Construct "${concept.name}" has no operational definition`);
      }
      if (!concept.derived_from_condition_1?.trim()) {
        findings.push(`Construct "${concept.name}" does not document derivation from Condition 1`);
      }
    }
  }
  if (!onto.exclusions?.length) {
    findings.push("No explicit exclusions documented; ontology boundary is undefined");
  }

  return {
    condition: "Condition 2 (Ontology Specification)",
    status: findings.length === 0 ? "pass" : "fail",
    findings,
  };
}

function checkCondition3(spec: CraftSpecification): ConditionResult {
  const findings: string[] = [];
  const instruments = spec.condition_3_measurement_instruments;

  if (!instruments.data_sources?.length) {
    findings.push("No data sources declared");
  }
  if (!instruments.collection_protocol?.trim()) {
    findings.push("Collection protocol is absent");
  }
  if (!instruments.failure_handling?.trim()) {
    findings.push("Failure handling procedure is absent");
  }

  // Requirement 3.5: adversarial robustness conditions
  if (!instruments.adversarial_robustness_conditions?.length) {
    findings.push("No adversarial robustness conditions declared (Requirement 3.5): this is the primary surface exploited by flash loan and price manipulation oracle attacks");
  } else {
    for (const arc of instruments.adversarial_robustness_conditions) {
      if (!arc.rejection_trigger?.trim()) {
        findings.push(`Adversarial robustness condition "${arc.condition_id}" has no rejection trigger: condition cannot produce rejections and does not satisfy the adversarial gate`);
      }
    }
  }

  return {
    condition: "Condition 3 (Measurement Instrument Specification)",
    status: findings.length === 0 ? "pass" : "fail",
    findings,
  };
}

function checkCondition4(spec: CraftSpecification): ConditionResult {
  const findings: string[] = [];
  const criteria = spec.condition_4_evaluation_criteria;

  if (!criteria.acceptance_thresholds?.length) {
    findings.push("No acceptance thresholds pre-specified");
  }
  if (!criteria.anomaly_detection_rules?.length) {
    findings.push("No anomaly detection rules declared");
  }
  if (!criteria.pre_specification_date?.trim()) {
    findings.push("Pre-specification date is absent: cannot verify criteria preceded data collection");
  }

  return {
    condition: "Condition 4 (Evaluation Criteria Specification)",
    status: findings.length === 0 ? "pass" : "fail",
    findings,
  };
}

function checkCondition5(spec: CraftSpecification): ConditionResult {
  const findings: string[] = [];
  const logic = spec.condition_5_decision_logic;

  if (!logic.output_mapping?.length) {
    findings.push("No output-to-state mappings declared");
  }
  if (!logic.permitted_input_range?.trim()) {
    findings.push("Permitted input range is absent: implicit specification gap (the Mango Markets defense surface)");
  }
  if (!logic.prohibited_inputs?.length) {
    findings.push("No prohibited inputs declared: decision logic has no explicit exclusion boundary");
  }

  return {
    condition: "Condition 5 (Decision Logic Declaration)",
    status: findings.length === 0 ? "pass" : "fail",
    findings,
  };
}

function checkCondition6(spec: CraftSpecification): ConditionResult {
  const findings: string[] = [];
  const feedback = spec.condition_6_feedback_protocol;

  if (!feedback.error_signal_mechanism?.trim()) {
    findings.push("No error signal mechanism declared");
  }
  if (!feedback.propagation_targets?.length) {
    findings.push("No feedback propagation targets declared: errors cannot reach prior conditions");
  } else {
    const requiredTargets: string[] = [
      "condition_1", "condition_2", "condition_3", "condition_4", "condition_5",
    ];
    const declaredTargets = feedback.propagation_targets.map((t) => t.condition);
    for (const required of requiredTargets) {
      if (!declaredTargets.includes(required as any)) {
        findings.push(`Feedback propagation to ${required} is not declared`);
      }
    }
  }
  if (!feedback.dispute_procedure?.trim()) {
    findings.push("No dispute procedure declared");
  }
  if (!feedback.lifecycle_persistence_commitment?.trim()) {
    findings.push("No lifecycle persistence commitment declared: feedback mechanism may not survive upgrades or redeployment");
  }

  return {
    condition: "Condition 6 (Feedback Protocol)",
    status: findings.length === 0 ? "pass" : "fail",
    findings,
  };
}

// The adversarial gate checks whether the specification can produce rejections.
// A specification that accepts all inputs under all conditions is not genuinely falsifiable.
function checkAdversarialGate(spec: CraftSpecification): "pass" | "fail" | "not-evaluated" {
  const arcs = spec.condition_3_measurement_instruments?.adversarial_robustness_conditions;
  const thresholds = spec.condition_4_evaluation_criteria?.acceptance_thresholds;
  const prohibitedInputs = spec.condition_5_decision_logic?.prohibited_inputs;

  if (!arcs?.length && !thresholds?.length && !prohibitedInputs?.length) {
    return "fail";
  }

  const hasRejectionTrigger = arcs?.some((a) => a.rejection_trigger?.trim());
  const hasRejectionThreshold = thresholds?.some((t) => t.value !== undefined);
  const hasProhibitedInputs = prohibitedInputs?.length > 0;

  if (!hasRejectionTrigger && !hasRejectionThreshold && !hasProhibitedInputs) {
    return "fail";
  }

  return "pass";
}

function buildSummary(
  conditions: ConditionResult[],
  adversarialGate: "pass" | "fail" | "not-evaluated"
): string {
  const passing = conditions.filter((c) => c.status === "pass").length;
  const failing = conditions.filter((c) => c.status === "fail").length;
  const totalFindings = conditions.reduce((n, c) => n + c.findings.length, 0);

  return `${passing} of 6 conditions pass. ${failing} condition(s) have findings. ` +
    `${totalFindings} total finding(s). Adversarial gate: ${adversarialGate}.`;
}
