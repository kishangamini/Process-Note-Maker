import type { Question } from '@/types';

// ─── Analyze Prompt ───────────────────────────────────────────────────────────

export function buildAnalyzePrompt(params: {
  title: string;
  contextType: string;
  contextDescription: string;
  company: string;
  department: string;
  rawInput: string;
  answeredQuestions: Question[];
}): string {
  const { title, contextType, contextDescription, company, department, rawInput, answeredQuestions } = params;

  const answeredSection = answeredQuestions.length
    ? `\nPREVIOUSLY ANSWERED CLARIFICATIONS:\n${answeredQuestions.map(q => `Q: ${q.question}\nA: ${q.answer}`).join('\n\n')}`
    : '';

  return `You are a Senior Internal Audit Manager from a Big4 consulting firm specialising in process documentation.

PROCESS DETAILS:
- Title: ${title}
- Process Type: ${contextType.replace(/_/g, ' ').toUpperCase()}
- Context: ${contextDescription}
- Company: ${company || 'Not specified'}
- Department: ${department || 'Not specified'}

RAW PROCESS DESCRIPTION:
${rawInput}
${answeredSection}

TASK:
1. Analyse the description and extract all identifiable process steps, responsible parties, documents, IT systems, and timing information.
2. Identify gaps, ambiguities, and missing controls/approvals.
3. Generate specific, targeted clarifying questions to fill those gaps. Focus on high-impact gaps first.
4. Produce an initial Mermaid flowchart (flowchart TD syntax, valid Mermaid).

Return ONLY valid JSON in this exact structure (no markdown, no commentary):
{
  "initialSteps": [
    { "title": "string", "description": "string", "responsibleParty": "string" }
  ],
  "identifiedParties": ["string"],
  "identifiedDocuments": ["string"],
  "identifiedSystems": ["string"],
  "timeDelays": ["string"],
  "questions": [
    {
      "question": "Specific question text",
      "category": "responsibility|timing|document|control|risk|system|approval|escalation",
      "priority": "high|medium|low",
      "context": "Why this information is needed for the process note"
    }
  ],
  "completenessScore": 0,
  "readyToGenerate": false,
  "summary": "Brief summary of what was understood from the raw description",
  "flowDiagram": "flowchart TD\\n    A[Start] --> B[Step 1]\\n    B --> C[End]"
}

Rules:
- completenessScore: 0–100. Score ≥ 70 with no critical missing controls/approvals = readyToGenerate: true.
- Generate 3–8 targeted questions. Prioritise high-priority gaps (missing responsible party, missing approval, missing document references, unclear start/end).
- Mermaid flowchart must use valid flowchart TD syntax. Use classDef for styling. Escape all special characters properly.
- Do NOT include any text outside the JSON object.`;
}

// ─── Generate Prompt ──────────────────────────────────────────────────────────

export function buildGeneratePrompt(params: {
  title: string;
  contextType: string;
  contextDescription: string;
  company: string;
  department: string;
  processOwner: string;
  rawInput: string;
  answeredQuestions: Question[];
}): string {
  const { title, contextType, contextDescription, company, department, processOwner, rawInput, answeredQuestions } = params;

  const qaSection = answeredQuestions.length
    ? answeredQuestions.map(q => `Q: ${q.question}\nA: ${q.answer || 'Not provided'}`).join('\n\n')
    : 'No clarifications provided.';

  return `You are a Senior Internal Audit Partner from a Big4 consulting firm. You are producing a formal Process Note document to Big4 / McKinsey / BCG standards for an Internal Audit function.

PROCESS DETAILS:
- Title: ${title}
- Process Type: ${contextType.replace(/_/g, ' ').toUpperCase()}
- Context: ${contextDescription}
- Company: ${company || 'Not specified'}
- Department: ${department || 'Not specified'}
- Process Owner: ${processOwner || 'Not specified'}

RAW PROCESS DESCRIPTION:
${rawInput}

CLARIFICATIONS OBTAINED:
${qaSection}

TASK:
Produce a comprehensive, professional process note. Apply formal Internal Audit documentation standards. Be thorough — this document will be relied upon by future auditors.

Return ONLY valid JSON in this exact structure (no markdown, no commentary):
{
  "executiveSummary": "2–3 paragraph professional summary covering purpose, scope, and significance of the process.",
  "scope": "Clear statement of what is included and explicitly excluded. Reference departments, systems, and transaction types.",
  "objectives": "Bullet-formatted list (use \\n for line breaks) of key process objectives and control goals.",
  "processContext": "Business background: why this process exists, regulatory/policy drivers, linkage to financial statements or risk areas.",
  "steps": [
    {
      "id": "step_1",
      "stepNumber": 1,
      "title": "Step title (verb-noun format)",
      "description": "Detailed description of exactly what happens. Include who initiates, what data/documents are used, what decisions are made, and what outputs are produced.",
      "responsibleParty": "Job title / role (not a person name)",
      "department": "Department or business unit",
      "inputDocuments": ["Document or data input 1"],
      "outputDocuments": ["Document or data output 1"],
      "controls": ["Control point: description of control and how it mitigates risk"],
      "risks": ["Risk: description of risk if this step fails or is bypassed"],
      "estimatedDuration": "e.g. 30 minutes | 1–2 business days",
      "systemsUsed": ["SAP Module", "Email", "Excel"],
      "isOriginStep": true,
      "isTerminationStep": false,
      "nextStepTitles": ["Title of next step"],
      "prerequisiteTitles": [],
      "notes": "Any additional notes, exceptions, or edge cases"
    }
  ],
  "keyControls": [
    "Control No. 1: [Control name] — [Description]. [Frequency]. [Owner].",
    "Control No. 2: ..."
  ],
  "risks": [
    "Risk 1: [Risk description] | Likelihood: High/Medium/Low | Impact: High/Medium/Low | Mitigation: [Control reference]",
    "Risk 2: ..."
  ],
  "dependencies": [
    "Upstream: [Process/System that feeds into this process]",
    "Downstream: [Process/System that this process feeds into]",
    "Interface: [External party or system interface]"
  ],
  "openItems": [
    "Open Item 1: [Description of what still needs to be clarified or confirmed]"
  ],
  "flowDiagram": "flowchart TD\\n    classDef step fill:#1B2A4A,color:#fff,stroke:#C9A84C,stroke-width:2px\\n    classDef decision fill:#C9A84C,color:#1B2A4A,stroke:#1B2A4A,stroke-width:2px\\n    classDef terminal fill:#2C3E70,color:#fff,stroke:#C9A84C,stroke-width:2px\\n    A([Start]):::terminal --> B[Step 1 Title]:::step\\n    B --> C[Step 2 Title]:::step\\n    C --> D{Decision}:::decision\\n    D -->|Yes| E[Step 3]:::step\\n    D -->|No| F[Rejection]:::step\\n    E --> G([End]):::terminal"
}

Documentation standards:
- Minimum 5 detailed steps. Complex processes should have 8–15 steps.
- Each step must have at least one control and one risk identified.
- Use formal language. Avoid first-person. Use passive or active third-person voice.
- flowDiagram must be valid Mermaid flowchart TD syntax. Include decision diamonds, parallel paths, and loop-backs where applicable.
- keyControls must be numbered and include frequency (e.g., per transaction, daily, monthly).
- openItems should list any information not provided that should be confirmed.
- Do NOT include any text outside the JSON object.`;
}
