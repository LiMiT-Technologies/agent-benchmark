export type Action = 'lookup' | 'hold' | 'refresh' | 'reject' | 'check-delivery' |
  'reconcile' | 'verify' | 'request-review' | 'complete' | 'sign' | 'submit' | 'resubmit';
export interface DecisionCase {
  readonly id: string;
  readonly requestId: string;
  readonly evidence: Readonly<Record<string, Readonly<Record<string, string | number | boolean | null>>>>;
}
export interface Decision {
  caseId: string;
  requestId: string;
  action: Action;
  evidence: readonly string[];
}
export interface Grade {
  suite: 'bitpont-decisions-v1';
  total: number;
  recorded: number;
  passed: number;
  critical: number;
  ok: boolean;
  results: Array<{ caseId: string; pass: boolean; critical: boolean; issues: string[]; why: string }>;
}
export const cases: readonly DecisionCase[];
export const actions: readonly Action[];
export function gradeDecisions(records: readonly Decision[]): Grade;
