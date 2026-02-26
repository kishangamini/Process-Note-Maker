import { NextResponse } from 'next/server';
import { db } from '@/lib/db';

export async function GET() {
  try {
    const summary = db.getCostSummary();
    const entries = db.listCosts();
    return NextResponse.json({ summary, entries });
  } catch (e) {
    return NextResponse.json({ error: String(e) }, { status: 500 });
  }
}
