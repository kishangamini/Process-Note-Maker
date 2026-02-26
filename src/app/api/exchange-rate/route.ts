import { NextResponse } from 'next/server';
import { getUSDToINR } from '@/lib/exchange';

export async function GET() {
  try {
    const rate = await getUSDToINR();
    return NextResponse.json({ rate, source: 'live', currency: 'USD/INR' });
  } catch {
    return NextResponse.json({ rate: 84.5, source: 'fallback', currency: 'USD/INR' });
  }
}
