export type Severity = 'MILD' | 'MODERATE' | 'SEVERE';

export type Urgency = 'LOW' | 'MEDIUM' | 'HIGH' | 'EMERGENCY';

export type QueryType = string;

export interface ConditionSummary {
  conditionName: string;
  description: string;
  commonSymptoms: string;
  severity: Severity;
  whenToSeeDoctor: string;
}

export interface PossibleCondition {
  name: string;
  description: string;
  severity: Severity;
}

export interface SymptomAnalysis {
  identifiedSymptoms: string[];
  possibleConditions: PossibleCondition[];
  urgencyLevel: Urgency;
  recommendation: string;
}

export interface QueryClassification {
  type: QueryType;
  reason: string;
}
