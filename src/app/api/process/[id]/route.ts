import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

export async function GET(_req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const note = db.getNote(params.id);
    if (!note) return NextResponse.json({ error: 'Not found' }, { status: 404 });

    const questions = db.listQuestions(params.id);
    const versions  = db.listVersions(params.id);
    const costs     = db.listCosts(params.id);

    return NextResponse.json({ ...note, questions, versions, costs });
  } catch (e) {
    return NextResponse.json({ error: String(e) }, { status: 500 });
  }
}

export async function PATCH(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const body = await req.json();
    const note = db.getNote(params.id);
    if (!note) return NextResponse.json({ error: 'Not found' }, { status: 404 });

    if (body.status) {
      db.updateNoteStatus(params.id, body.status);
    }
    return NextResponse.json({ success: true });
  } catch (e) {
    return NextResponse.json({ error: String(e) }, { status: 500 });
  }
}

export async function DELETE(_req: NextRequest, { params }: { params: { id: string } }) {
  try {
    db.deleteNote(params.id);
    return NextResponse.json({ success: true });
  } catch (e) {
    return NextResponse.json({ error: String(e) }, { status: 500 });
  }
}
