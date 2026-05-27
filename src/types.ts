// CRAFT Specification Types
// Mirrors the JSON Schema at schemas/craft-specification-schema-v0.1.0.json

export interface CraftAttestation {
  attested_by: string;
  attested_at: string; // ISO 8601
  attester_independence_statement: string;
  attestation_scope: string;
}

export interface Condition1DecisionContext {
  decision_statement: string;
  consuming_contracts: string[];
  decision_requirements: string;
  falsifiability_statement: string;
  composable_scope_boundary?: string;
}

export interface Condition2Ontology {
  constructs: OntologyConcept[];
  exclusions: string[];
  ontology_version: string;
}

export interface OntologyConcept {
  name: string;
  operational_definition: string;
  derived_from_condition_1: string;
}

export interface Condition3MeasurementInstruments {
  data_sources: DataSource[];
  collection_protocol: string;
  failure_handling: string;
  adversarial_robustness_conditions: AdversarialRobustnessCondition[];
}

export interface DataSource {
  source_id: string;
  source_type: string;
  known_limitations: string;
  instrument_validity_basis: string;
}

export interface AdversarialRobustnessCondition {
  condition_id: string;
  description: string;
  minimum_threshold: string;
  rejection_trigger: string;
}

export interface Condition4EvaluationCriteria {
  acceptance_thresholds: Threshold[];
  anomaly_detection_rules: AnomalyRule[];
  pre_specification_date: string; // must precede data collection start
}

export interface Threshold {
  field: string;
  operator: string;
  value: string | number;
  rationale: string;
}

export interface AnomalyRule {
  rule_id: string;
  description: string;
  action: "reject" | "flag" | "escalate";
}

export interface Condition5DecisionLogic {
  output_mapping: OutputMapping[];
  permitted_input_range: string;
  prohibited_inputs: string[];
  logic_version: string;
}

export interface OutputMapping {
  oracle_output_field: string;
  contract_state_change: string;
  mapping_rationale: string;
}

export interface Condition6FeedbackProtocol {
  error_signal_mechanism: string;
  propagation_targets: FeedbackPropagationTarget[];
  dispute_procedure: string;
  lifecycle_persistence_commitment: string;
}

export interface FeedbackPropagationTarget {
  condition: "condition_1" | "condition_2" | "condition_3" | "condition_4" | "condition_5";
  propagation_procedure: string;
}

export interface CraftSpecification {
  schema_version: string;
  specification_id: string;
  specification_version: string;
  created_at: string;
  domain: "oracle" | "grants" | "general";
  attestation: CraftAttestation;
  condition_1_decision_context: Condition1DecisionContext;
  condition_2_ontology: Condition2Ontology;
  condition_3_measurement_instruments: Condition3MeasurementInstruments;
  condition_4_evaluation_criteria: Condition4EvaluationCriteria;
  condition_5_decision_logic: Condition5DecisionLogic;
  condition_6_feedback_protocol: Condition6FeedbackProtocol;
}

export type ConditionResult = {
  condition: string;
  status: "pass" | "fail" | "incomplete";
  findings: string[];
};

export type ComplianceReport = {
  specification_id: string;
  evaluated_at: string;
  overall_status: "compliant" | "non-compliant" | "incomplete";
  conditions: ConditionResult[];
  adversarial_gate_result: "pass" | "fail" | "not-evaluated";
  summary: string;
};
