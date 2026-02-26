import { NextRequest, NextResponse } from 'next/server';
import Anthropic from '@anthropic-ai/sdk';
import { db } from '@/lib/db';
import { calcCostUSD, toINR } from '@/lib/cost';
import { getUSDToINR } from '@/lib/exchange';
import { buildAnalyzePrompt } from '@/lib/prompts';
import { v4 as uuid } from 'uuid';

export async function POST(_req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const note = db.getNote(params.id);
    if (!note) return NextResponse.json({ error: 'Not found' }, { status: 404 });

    const settings = db.getSettings();
    const apiKey   = settings.anthropicApiKey || process.env.ANTHROPIC_API_KEY;
    if (!apiKey) return NextResponse.json({ error: 'Anthropic API key not configured. Go to Settings.' }, { status: 400 });

    const model = settings.defaultModel || 'claude-sonnet-4-6';
    const client = new Anthropic({ apiKey });

    const answeredQuestions = db.listQuestions(params.id).filter(q => q.status === 'answered');

    const prompt = buildAnalyzePrompt({
      title:              note.title,
      contextType:        note.contextType,
      contextDescription: note.contextDescription,
      company:            note.company,
      department:         note.department,
      rawInput:           note.rawInput,
      answeredQuestions,
    });

    const message = await client.messages.create({
      model,
      max_tokens: 4096,
      messages: [{ role: 'user', content: prompt }],
    });

    const rawText = message.content[0].type === 'text' ? message.content[0].text : '';
    const jsonText = rawText.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim();
    const result = JSON.parse(jsonText);

    // Store new questions (avoid duplicates)
    const existingTexts = new Set(db.listQuestions(params.id).map(q => q.question));
    for (const q of (result.questions ?? [])) {
      if (!existingTexts.has(q.question)) {
        db.insertQuestion({
          id:            uuid(),
          processNoteId: params.id,
          question:      q.question,
          category:      q.category   ?? 'general',
          priority:      q.priority   ?? 'medium',
          context:       q.context    ?? '',
        });
      }
    }

    // Track cost
    const inputTokens  = message.usage.input_tokens;
    const outputTokens = message.usage.output_tokens;
    const rate         = await getUSDToINR();
    const { usdCost, inputCostPer1M, outputCostPer1M } = calcCostUSD(model, inputTokens, outputTokens);
    db.insertCost({
      id:              uuid(),
      processNoteId:   params.id,
      operation:       'analyze',
      model,
      inputTokens,
      outputTokens,
      usdCost,
      inrCost:         toINR(usdCost, rate),
      exchangeRate:    rate,
      inputCostPer1M,
      outputCostPer1M,
    });

    // Update note status to in_progress
    db.updateNoteStatus(params.id, 'in_progress');

    return NextResponse.json({
      ...result,
      cost: { inputTokens, outputTokens, usdCost, inrCost: toINR(usdCost, rate), exchangeRate: rate },
    });
  } catch (e) {
    console.error('Analyze error:', e);
    return NextResponse.json({ error: String(e) }, { status: 500 });
  }
}
