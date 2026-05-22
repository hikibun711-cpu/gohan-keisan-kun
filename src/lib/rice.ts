export type Counts = {
  children: number;
  adults: number;
  extras: number;
};

export type Settings = {
  childGrams: number;
  adultGrams: number;
  extraGrams: number;
  gramsPerGo: number;
};

export type RiceResult = {
  totalGrams: number;
  go: number;
  goWithFivePercent: number;
  goWithTenPercent: number;
  recommendedGo: number;
  summary: string;
};

export const DEFAULT_COUNTS: Counts = {
  children: 0,
  adults: 0,
  extras: 0
};

export const DEFAULT_SETTINGS: Settings = {
  childGrams: 140,
  adultGrams: 200,
  extraGrams: 200,
  gramsPerGo: 330
};

export function clampPersonCount(value: unknown): number {
  const numberValue = Number(value);
  if (!Number.isFinite(numberValue)) {
    return 0;
  }

  return Math.max(0, Math.floor(numberValue));
}

export function clampGramSetting(value: unknown, fallback: number): number {
  const numberValue = Number(value);
  if (!Number.isFinite(numberValue) || numberValue <= 0) {
    return fallback;
  }

  return numberValue;
}

export function calculateRice(counts: Counts, settings: Settings): RiceResult {
  const safeCounts = {
    children: clampPersonCount(counts.children),
    adults: clampPersonCount(counts.adults),
    extras: clampPersonCount(counts.extras)
  };

  const safeSettings = {
    childGrams: clampGramSetting(settings.childGrams, DEFAULT_SETTINGS.childGrams),
    adultGrams: clampGramSetting(settings.adultGrams, DEFAULT_SETTINGS.adultGrams),
    extraGrams: clampGramSetting(settings.extraGrams, DEFAULT_SETTINGS.extraGrams),
    gramsPerGo: clampGramSetting(settings.gramsPerGo, DEFAULT_SETTINGS.gramsPerGo)
  };

  const totalGrams =
    safeCounts.children * safeSettings.childGrams +
    safeCounts.adults * safeSettings.adultGrams +
    safeCounts.extras * safeSettings.extraGrams;
  const go = totalGrams / safeSettings.gramsPerGo;
  const goWithFivePercent = go * 1.05;
  const goWithTenPercent = go * 1.1;

  return {
    totalGrams,
    go,
    goWithFivePercent,
    goWithTenPercent,
    recommendedGo: Math.ceil(goWithTenPercent),
    summary: `子供${safeCounts.children}人、大人${safeCounts.adults}人、当日追加${safeCounts.extras}人`
  };
}

export function formatGo(value: number): string {
  return value.toLocaleString("ja-JP", {
    maximumFractionDigits: 1,
    minimumFractionDigits: value > 0 && value < 10 ? 1 : 0
  });
}

export function formatGrams(value: number): string {
  return value.toLocaleString("ja-JP");
}
