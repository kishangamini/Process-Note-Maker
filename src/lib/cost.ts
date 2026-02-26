export interface ModelPricing {
  inputCostPer1M: number;
  outputCostPer1M: number;
  label: string;
}

export const MODEL_PRICING: Record<string, ModelPricing> = {
  'claude-opus-4-6':              { inputCostPer1M: 15,   outputCostPer1M: 75,   label: 'Claude Opus 4.6' },
  'claude-sonnet-4-6':            { inputCostPer1M: 3,    outputCostPer1M: 15,   label: 'Claude Sonnet 4.6' },
  'claude-3-5-sonnet-20241022':   { inputCostPer1M: 3,    outputCostPer1M: 15,   label: 'Claude 3.5 Sonnet' },
  'claude-3-haiku-20240307':      { inputCostPer1M: 0.25, outputCostPer1M: 1.25, label: 'Claude 3 Haiku' },
};

export function calcCostUSD(
  model: string,
  inputTokens: number,
  outputTokens: number,
): { usdCost: number; inputCostPer1M: number; outputCostPer1M: number } {
  const p = MODEL_PRICING[model] ?? MODEL_PRICING['claude-sonnet-4-6'];
  return {
    usdCost:         (inputTokens / 1_000_000) * p.inputCostPer1M + (outputTokens / 1_000_000) * p.outputCostPer1M,
    inputCostPer1M:  p.inputCostPer1M,
    outputCostPer1M: p.outputCostPer1M,
  };
}

export function toINR(usdCost: number, rate: number) {
  return usdCost * rate;
}

export function formatINR(amount: number) {
  return new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 4 }).format(amount);
}

export function formatUSD(amount: number) {
  return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 6 }).format(amount);
}
