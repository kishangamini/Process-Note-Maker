let cached: { rate: number; at: number } | null = null;
const TTL = 60 * 60 * 1000; // 1 hour

export async function getUSDToINR(): Promise<number> {
  if (cached && Date.now() - cached.at < TTL) return cached.rate;

  try {
    const res = await fetch('https://open.er-api.com/v6/latest/USD', { next: { revalidate: 3600 } });
    if (res.ok) {
      const data = await res.json();
      if (data.result === 'success' && data.rates?.INR) {
        cached = { rate: data.rates.INR, at: Date.now() };
        return cached.rate;
      }
    }
  } catch { /* network unavailable */ }

  // Secondary source
  try {
    const res = await fetch('https://api.exchangerate-api.com/v4/latest/USD');
    if (res.ok) {
      const data = await res.json();
      if (data.rates?.INR) {
        cached = { rate: data.rates.INR, at: Date.now() };
        return cached.rate;
      }
    }
  } catch { /* ignore */ }

  return cached?.rate ?? 84.5; // sensible fallback
}
