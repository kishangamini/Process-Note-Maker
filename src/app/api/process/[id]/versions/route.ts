import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

export async function GET(_req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const versions = db.listVersions(params.id);
    return NextResponse.json(versions);
  } catch (e) {
    return NextResponse.json({ error: String(e) }, { status: 500 });
  }
}
