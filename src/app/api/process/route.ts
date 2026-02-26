import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { v4 as uuid } from 'uuid';

export async function GET() {
  try {
    const notes = db.listNotes();
    return NextResponse.json(notes);
  } catch (e) {
    return NextResponse.json({ error: String(e) }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const settings = db.getSettings();

    if (!body.title?.trim()) {
      return NextResponse.json({ error: 'Title is required' }, { status: 400 });
    }
    if (!body.rawInput?.trim()) {
      return NextResponse.json({ error: 'Raw process description is required' }, { status: 400 });
    }

    const id = uuid();
    db.createNote({
      id,
      title:              body.title.trim(),
      contextType:        body.contextType        ?? 'other',
      contextDescription: body.contextDescription ?? '',
      company:            body.company            ?? settings.companyName,
      department:         body.department         ?? '',
      processOwner:       body.processOwner       ?? '',
      reviewer:           body.reviewer           ?? '',
      status:             'draft',
      rawInput:           body.rawInput.trim(),
      createdBy:          settings.userName || 'Admin',
    });

    return NextResponse.json({ id }, { status: 201 });
  } catch (e) {
    return NextResponse.json({ error: String(e) }, { status: 500 });
  }
}
