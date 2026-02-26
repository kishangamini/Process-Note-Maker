// ─── Domain Types ─────────────────────────────────────────────────────────────

export type ProcessStatus = 'draft' | 'in_progress' | 'complete' | 'under_review';

export type ProcessContextType =
  | 'warranty'
  | 'contract_labour'
  | 'procurement'
  | 'accounts_payable'
  | 'accounts_receivable'
  | 'payroll'
  | 'inventory'
  | 'compliance'
  | 'it_controls'
  | 'revenue'
  | 'expense'
  | 'fixed_assets'
  | 'other';

export interface ProcessStep {
  id: string;
  stepNumber: number;
  title: string;
  description: string;
  responsibleParty: string;
  department: string;
  inputDocuments: string[];
  outputDocuments: string[];
  controls: string[];
  risks: string[];
  estimatedDuration: string;
  systemsUsed: string[];
  isOriginStep: boolean;
  isTerminationStep: boolean;
  nextStepTitles: string[];
  prerequisiteTitles: string[];
  notes: string;
}

export interface ProcessNoteContent {
  executiveSummary: string;
  scope: string;
  objectives: string;
  processContext: string;
  steps: ProcessStep[];
  keyControls: string[];
  risks: string[];
  dependencies: string[];
  openItems: string[];
}

export interface ProcessNote {
  id: string;
  title: string;
  contextType: ProcessContextType;
  contextDescription: string;
  company: string;
  department: string;
  processOwner: string;
  reviewer: string;
  status: ProcessStatus;
  rawInput: string;
  content: ProcessNoteContent | null;
  flowDiagram: string | null;
  createdBy: string;
  createdAt: string;
  updatedAt: string;
  currentVersion: number;
}

export interface Version {
  id: string;
  processNoteId: string;
  versionNumber: number;
  title: string;
  content: ProcessNoteContent;
  flowDiagram: string | null;
  changeSummary: string;
  changedBy: string;
  changedAt: string;
}

export interface Question {
  id: string;
  processNoteId: string;
  question: string;
  category: string;
  priority: 'high' | 'medium' | 'low';
  context: string;
  answer: string | null;
  status: 'pending' | 'answered' | 'skipped';
  askedAt: string;
  answeredAt: string | null;
}

export interface CostEntry {
  id: string;
  processNoteId: string | null;
  operation: string;
  model: string;
  inputTokens: number;
  outputTokens: number;
  usdCost: number;
  inrCost: number;
  exchangeRate: number;
  inputCostPer1M: number;
  outputCostPer1M: number;
  createdAt: string;
}

export interface CostSummary {
  totalUsd: number;
  totalInr: number;
  totalInputTokens: number;
  totalOutputTokens: number;
  monthlyUsd: number;
  monthlyInr: number;
  fyUsd: number;
  fyInr: number;
  latestExchangeRate: number;
  entryCount: number;
}

export interface AnalyzeResult {
  questions: { question: string; category: string; priority: string; context: string }[];
  initialSteps: { title: string; description: string; responsibleParty: string }[];
  identifiedParties: string[];
  identifiedDocuments: string[];
  identifiedSystems: string[];
  timeDelays: string[];
  completenessScore: number;
  readyToGenerate: boolean;
  flowDiagram: string;
  summary: string;
}

export interface AppSettings {
  anthropicApiKey: string;
  userName: string;
  companyName: string;
  defaultModel: string;
}

// ─── Context Label Map ─────────────────────────────────────────────────────────

export const CONTEXT_LABELS: Record<ProcessContextType, string> = {
  warranty:           'Warranty Management',
  contract_labour:    'Contract Labour',
  procurement:        'Procurement',
  accounts_payable:   'Accounts Payable',
  accounts_receivable:'Accounts Receivable',
  payroll:            'Payroll',
  inventory:          'Inventory Management',
  compliance:         'Compliance',
  it_controls:        'IT Controls',
  revenue:            'Revenue Recognition',
  expense:            'Expense Management',
  fixed_assets:       'Fixed Assets',
  other:              'Other',
};

export const STATUS_LABELS: Record<ProcessStatus, string> = {
  draft:        'Draft',
  in_progress:  'In Progress',
  complete:     'Complete',
  under_review: 'Under Review',
};
