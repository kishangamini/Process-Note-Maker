import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

export async function GET(_req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const questions = db.listQuestions(params.id);
    return NextResponse.json(questions);
  } catch (e) {
    return NextResponse.json({ error: String(e) }, { status: 500 });
  }
}

export async function PATCH(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const body = await req.json();
    if (!body.questionId) return NextResponse.json({ error: 'questionId required' }, { status: 400 });

    if (body.action === 'answer') {
      if (!body.answer?.trim()) return NextResponse.json({ error: 'answer required' }, { status: 400 });
      db.answerQuestion(body.questionId, body.answer.trim());
    } else if (body.action === 'skip') {
      db.skipQuestion(body.questionId);
    } else {
      return NextResponse.json({ error: 'action must be answer|skip' }, { status: 400 });
    }

    const questions = db.listQuestions(params.id);
    return NextResponse.json(questions);
  } catch (e) {
    return NextResponse.json({ error: String(e) }, { status: 500 });
  }
}
