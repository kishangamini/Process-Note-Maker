import { NextRequest, NextResponse } from 'next/server';
import Anthropic from '@anthropic-ai/sdk';
import { db } from '@/lib/db';
import { calcCostUSD, toINR } from '@/lib/cost';
import { getUSDToINR } from '@/lib/exchange';
import { buildGeneratePrompt } from '@/lib/prompts';
import { v4 as uuid } from 'uuid';

export async function POST(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const body     = await req.json().catch(() => ({}));
    const note     = db.getNote(params.id);
    if (!note) return NextResponse.json({ error: 'Not found' }, { status: 404 });

    const settings = db.getSettings();
    const apiKey   = settings.anthropicApiKey || process.env.ANTHROPIC_API_KEY;
    if (!apiKey) return NextResponse.json({ error: 'Anthropic API key not configured. Go to Settings.' }, { status: 400 });

    const model  = settings.defaultModel || 'claude-sonnet-4-6';
    const client = new Anthropic({ apiKey });

    const allQuestions = db.listQuestions(params.id);
    const answered     = allQuestions.filter(q => q.status === 'answered');

    const prompt = buildGeneratePrompt({
      title:              note.title,
      contextType:        note.contextType,
      contextDescription: note.contextDescription,
      company:            note.company,
      department:         note.department,
      processOwner:       note.processOwner,
      rawInput:           note.rawInput,
      answeredQuestions:  answered,
    });

    const message = await client.messages.create({
      model,
      max_tokens: 8192,
      messages: [{ role: 'user', content: prompt }],
    });

    const rawText  = message.content[0].type === 'text' ? message.content[0].text : '';
    const jsonText = rawText.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim();
    const result   = JSON.parse(jsonText);

    // Normalise steps — ensure all fields exist
    const steps = (result.steps ?? []).map((s: Record<string, unknown>, idx: number) => ({
      id:               s.id              ?? `step_${idx + 1}`,
      stepNumber:       s.stepNumber      ?? idx + 1,
      title:            s.title           ?? '',
      description:      s.description     ?? '',
      responsibleParty: s.responsibleParty ?? '',
      department:       s.department       ?? '',
      inputDocuments:   s.inputDocuments   ?? [],
      outputDocuments:  s.outputDocuments  ?? [],
      controls:         s.controls         ?? [],
      risks:            s.risks            ?? [],
      estimatedDuration:s.estimatedDuration ?? '',
      systemsUsed:      s.systemsUsed       ?? [],
      isOriginStep:     s.isOriginStep      ?? idx === 0,
      isTerminationStep:s.isTerminationStep ?? false,
      nextStepTitles:   s.nextStepTitles    ?? [],
      prerequisiteTitles: s.prerequisiteTitles ?? [],
      notes:            s.notes            ?? '',
    }));

    const content = {
      executiveSummary: result.executiveSummary ?? '',
      scope:            result.scope            ?? '',
      objectives:       result.objectives       ?? '',
      processContext:   result.processContext    ?? '',
      steps,
      keyControls:      result.keyControls   ?? [],
      risks:            result.risks          ?? [],
      dependencies:     result.dependencies   ?? [],
      openItems:        result.openItems      ?? [],
    };

    // Save version snapshot before updating
    const currentNote = db.getNote(params.id);
    if (currentNote?.content) {
      db.saveVersion({
        id:            uuid(),
        processNoteId: params.id,
        versionNumber: currentNote.currentVersion,
        title:         currentNote.title,
        content:       currentNote.content,
        flowDiagram:   currentNote.flowDiagram,
        changeSummary: body.changeSummary || 'Process note generated / regenerated',
        changedBy:     body.changedBy || settings.userName || 'Admin',
      });
    }

    db.updateNoteContent(params.id, content, result.flowDiagram ?? null, 'complete');

    // Track cost
    const inputTokens  = message.usage.input_tokens;
    const outputTokens = message.usage.output_tokens;
    const rate         = await getUSDToINR();
    const { usdCost, inputCostPer1M, outputCostPer1M } = calcCostUSD(model, inputTokens, outputTokens);
    db.insertCost({
      id:              uuid(),
      processNoteId:   params.id,
      operation:       'generate',
      model,
      inputTokens,
      outputTokens,
      usdCost,
      inrCost:         toINR(usdCost, rate),
      exchangeRate:    rate,
      inputCostPer1M,
      outputCostPer1M,
    });

    const updatedNote = db.getNote(params.id);
    return NextResponse.json({
      note: updatedNote,
      cost: { inputTokens, outputTokens, usdCost, inrCost: toINR(usdCost, rate), exchangeRate: rate },
    });
  } catch (e) {
    console.error('Generate error:', e);
    return NextResponse.json({ error: String(e) }, { status: 500 });
  }
}
