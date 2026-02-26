import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

export async function GET() {
  try {
    const settings = db.getSettings();
    // Never expose the raw API key to the client
    return NextResponse.json({
      ...settings,
      anthropicApiKey: settings.anthropicApiKey ? '••••••••••••••••' : '',
      hasApiKey: !!settings.anthropicApiKey,
    });
  } catch (e) {
    return NextResponse.json({ error: String(e) }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const current = db.getSettings();
    const updated = {
      anthropicApiKey: body.anthropicApiKey?.startsWith('••') ? current.anthropicApiKey : (body.anthropicApiKey ?? current.anthropicApiKey),
      userName:        body.userName        ?? current.userName,
      companyName:     body.companyName     ?? current.companyName,
      defaultModel:    body.defaultModel    ?? current.defaultModel,
    };
    db.saveSettings(updated);
    return NextResponse.json({ success: true });
  } catch (e) {
    return NextResponse.json({ error: String(e) }, { status: 500 });
  }
}
