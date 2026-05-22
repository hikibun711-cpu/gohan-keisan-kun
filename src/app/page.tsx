"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import {
  calculateRice,
  clampGramSetting,
  clampPersonCount,
  DEFAULT_COUNTS,
  DEFAULT_SETTINGS,
  formatGo,
  formatGrams,
  type Counts,
  type Settings
} from "@/lib/rice";

const APP_NAME = "ごはん計算くん";
const STORAGE_KEY = "gohan-keisan-kun";

type SavedState = {
  counts: Counts;
  settings: Settings;
};

const countFields = [
  { key: "children", label: "子供" },
  { key: "adults", label: "大人" },
  { key: "extras", label: "当日追加" }
] as const;

const settingFields = [
  { key: "childGrams", label: "子供1人あたりg", fallback: DEFAULT_SETTINGS.childGrams },
  { key: "adultGrams", label: "大人1人あたりg", fallback: DEFAULT_SETTINGS.adultGrams },
  { key: "extraGrams", label: "当日追加1人あたりg", fallback: DEFAULT_SETTINGS.extraGrams },
  { key: "gramsPerGo", label: "1合あたり炊き上がりg", fallback: DEFAULT_SETTINGS.gramsPerGo }
] as const;

function readNumberParam(params: URLSearchParams, key: string): number | null {
  const value = params.get(key);
  if (value === null || value.trim() === "") {
    return null;
  }

  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : null;
}

function buildShareUrl(counts: Counts, settings: Settings): string {
  const url = new URL(window.location.href);
  url.searchParams.set("children", String(clampPersonCount(counts.children)));
  url.searchParams.set("adults", String(clampPersonCount(counts.adults)));
  url.searchParams.set("extras", String(clampPersonCount(counts.extras)));
  url.searchParams.set("childGrams", String(clampGramSetting(settings.childGrams, DEFAULT_SETTINGS.childGrams)));
  url.searchParams.set("adultGrams", String(clampGramSetting(settings.adultGrams, DEFAULT_SETTINGS.adultGrams)));
  url.searchParams.set("extraGrams", String(clampGramSetting(settings.extraGrams, DEFAULT_SETTINGS.extraGrams)));
  url.searchParams.set("gramsPerGo", String(clampGramSetting(settings.gramsPerGo, DEFAULT_SETTINGS.gramsPerGo)));
  return url.toString();
}

function buildResultText(result: ReturnType<typeof calculateRice>, url: string): string {
  return [
    "【ごはん計算くん】",
    result.summary,
    "",
    `炊き上がりご飯量：${formatGrams(result.totalGrams)}g`,
    `必要な米：${formatGo(result.go)}合`,
    `5%余裕：${formatGo(result.goWithFivePercent)}合`,
    `10%余裕：${formatGo(result.goWithTenPercent)}合`,
    `おすすめ：${result.recommendedGo}合`,
    "",
    url
  ].join("\n");
}

export default function Home() {
  const [counts, setCounts] = useState<Counts>(DEFAULT_COUNTS);
  const [settings, setSettings] = useState<Settings>(DEFAULT_SETTINGS);
  const [shareMessage, setShareMessage] = useState("");
  const result = useMemo(() => calculateRice(counts, settings), [counts, settings]);

  useEffect(() => {
    if ("serviceWorker" in navigator) {
      navigator.serviceWorker.register("/sw.js").catch(() => undefined);
    }
  }, []);

  useEffect(() => {
    const saved = window.localStorage.getItem(STORAGE_KEY);
    if (saved) {
      try {
        const parsed = JSON.parse(saved) as Partial<SavedState>;
        setCounts({
          children: clampPersonCount(parsed.counts?.children),
          adults: clampPersonCount(parsed.counts?.adults),
          extras: clampPersonCount(parsed.counts?.extras)
        });
        setSettings({
          childGrams: clampGramSetting(parsed.settings?.childGrams, DEFAULT_SETTINGS.childGrams),
          adultGrams: clampGramSetting(parsed.settings?.adultGrams, DEFAULT_SETTINGS.adultGrams),
          extraGrams: clampGramSetting(parsed.settings?.extraGrams, DEFAULT_SETTINGS.extraGrams),
          gramsPerGo: clampGramSetting(parsed.settings?.gramsPerGo, DEFAULT_SETTINGS.gramsPerGo)
        });
      } catch {
        window.localStorage.removeItem(STORAGE_KEY);
      }
    }

    const params = new URLSearchParams(window.location.search);
    const nextCounts = {
      children: readNumberParam(params, "children"),
      adults: readNumberParam(params, "adults"),
      extras: readNumberParam(params, "extras")
    };
    const nextSettings = {
      childGrams: readNumberParam(params, "childGrams"),
      adultGrams: readNumberParam(params, "adultGrams"),
      extraGrams: readNumberParam(params, "extraGrams"),
      gramsPerGo: readNumberParam(params, "gramsPerGo")
    };

    if (Object.values(nextCounts).some((value) => value !== null)) {
      setCounts((current) => ({
        children: nextCounts.children === null ? current.children : clampPersonCount(nextCounts.children),
        adults: nextCounts.adults === null ? current.adults : clampPersonCount(nextCounts.adults),
        extras: nextCounts.extras === null ? current.extras : clampPersonCount(nextCounts.extras)
      }));
    }

    if (Object.values(nextSettings).some((value) => value !== null)) {
      setSettings((current) => ({
        childGrams:
          nextSettings.childGrams === null
            ? current.childGrams
            : clampGramSetting(nextSettings.childGrams, DEFAULT_SETTINGS.childGrams),
        adultGrams:
          nextSettings.adultGrams === null
            ? current.adultGrams
            : clampGramSetting(nextSettings.adultGrams, DEFAULT_SETTINGS.adultGrams),
        extraGrams:
          nextSettings.extraGrams === null
            ? current.extraGrams
            : clampGramSetting(nextSettings.extraGrams, DEFAULT_SETTINGS.extraGrams),
        gramsPerGo:
          nextSettings.gramsPerGo === null
            ? current.gramsPerGo
            : clampGramSetting(nextSettings.gramsPerGo, DEFAULT_SETTINGS.gramsPerGo)
      }));
    }
  }, []);

  useEffect(() => {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify({ counts, settings }));

    const nextUrl = buildShareUrl(counts, settings);
    window.history.replaceState(null, "", nextUrl);
  }, [counts, settings]);

  const updateCount = useCallback((key: keyof Counts, value: number) => {
    setCounts((current) => ({
      ...current,
      [key]: clampPersonCount(value)
    }));
  }, []);

  const stepCount = useCallback((key: keyof Counts, amount: number) => {
    setCounts((current) => ({
      ...current,
      [key]: clampPersonCount(current[key] + amount)
    }));
  }, []);

  const updateSetting = useCallback((key: keyof Settings, value: number, fallback: number) => {
    setSettings((current) => ({
      ...current,
      [key]: clampGramSetting(value, fallback)
    }));
  }, []);

  const reset = () => {
    setCounts(DEFAULT_COUNTS);
    setSettings(DEFAULT_SETTINGS);
    setShareMessage("リセットしました");
  };

  const share = async () => {
    const url = buildShareUrl(counts, settings);
    const text = buildResultText(result, url);

    try {
      if (navigator.share) {
        await navigator.share({ title: APP_NAME, text });
        setShareMessage("共有メニューを開きました");
        return;
      }

      await navigator.clipboard.writeText(text);
      setShareMessage("計算結果をコピーしました");
    } catch {
      setShareMessage("共有を中止しました");
    }
  };

  return (
    <main className="min-h-screen bg-rice-cream px-4 pb-8 pt-4">
      <div className="mx-auto flex w-full max-w-md flex-col gap-5">
        <header className="rounded-lg bg-white px-5 py-5 shadow-soft">
          <p className="text-lg font-bold text-rice-tomato">こども食堂</p>
          <h1 className="mt-1 text-4xl font-black leading-tight tracking-normal text-rice-ink">
            ごはん計算くん
          </h1>
          <p className="mt-3 text-lg leading-relaxed text-stone-700">
            人数を入れると、必要なご飯量と炊くお米の合数がすぐ分かります。
          </p>
        </header>

        <section className="rounded-lg bg-white p-4 shadow-soft" aria-label="人数入力">
          <h2 className="px-1 text-2xl font-black">人数</h2>
          <div className="mt-4 flex flex-col gap-4">
            {countFields.map((field) => (
              <div key={field.key} className="rounded-lg border-2 border-rice-peach bg-rice-cream p-3">
                <label className="block text-2xl font-black" htmlFor={field.key}>
                  {field.label}
                </label>
                <div className="mt-3 grid grid-cols-[64px_1fr_64px] items-center gap-3">
                  <button
                    className="h-16 rounded-lg bg-white text-4xl font-black shadow-sm active:scale-95"
                    type="button"
                    aria-label={`${field.label}を減らす`}
                    onClick={() => stepCount(field.key, -1)}
                  >
                    -
                  </button>
                  <input
                    id={field.key}
                    className="h-16 w-full rounded-lg border-2 border-rice-peach bg-white text-center text-4xl font-black"
                    inputMode="numeric"
                    min={0}
                    type="number"
                    value={counts[field.key]}
                    onChange={(event) => updateCount(field.key, Number(event.target.value))}
                  />
                  <button
                    className="h-16 rounded-lg bg-rice-tomato text-4xl font-black text-white shadow-sm active:scale-95"
                    type="button"
                    aria-label={`${field.label}を増やす`}
                    onClick={() => stepCount(field.key, 1)}
                  >
                    +
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>

        <section className="rounded-lg bg-white p-4 shadow-soft" aria-label="計算結果">
          <div className="rounded-lg bg-rice-tomato p-5 text-white">
            <p className="text-lg font-bold">実用的なおすすめ合数</p>
            <p className="mt-1 text-6xl font-black leading-none">{result.recommendedGo}</p>
            <p className="mt-2 text-2xl font-black">合</p>
          </div>

          <div className="mt-4 grid grid-cols-1 gap-3">
            <ResultCard label="必要な炊き上がりご飯量" value={`${formatGrams(result.totalGrams)} g`} />
            <ResultCard label="必要な米の合数" value={`${formatGo(result.go)} 合`} />
            <ResultCard label="5%余裕を見た合数" value={`${formatGo(result.goWithFivePercent)} 合`} />
            <ResultCard label="10%余裕を見た合数" value={`${formatGo(result.goWithTenPercent)} 合`} />
          </div>

          <p className="mt-4 rounded-lg bg-rice-cream px-4 py-3 text-xl font-bold leading-relaxed">
            {result.summary}
          </p>
        </section>

        <div className="grid grid-cols-2 gap-3">
          <button
            className="min-h-16 rounded-lg bg-rice-leaf px-4 py-4 text-xl font-black text-white shadow-soft active:scale-95"
            type="button"
            onClick={share}
          >
            結果を共有
          </button>
          <button
            className="min-h-16 rounded-lg bg-white px-4 py-4 text-xl font-black text-rice-tomato shadow-soft active:scale-95"
            type="button"
            onClick={reset}
          >
            リセット
          </button>
        </div>
        {shareMessage ? (
          <p className="rounded-lg bg-white px-4 py-3 text-center text-lg font-bold text-rice-leaf shadow-soft">
            {shareMessage}
          </p>
        ) : null}

        <details className="rounded-lg bg-white p-4 shadow-soft">
          <summary className="cursor-pointer text-2xl font-black">設定</summary>
          <div className="mt-4 flex flex-col gap-4">
            {settingFields.map((field) => (
              <label key={field.key} className="block rounded-lg border-2 border-rice-peach bg-rice-cream p-3">
                <span className="text-lg font-black">{field.label}</span>
                <input
                  className="mt-2 h-14 w-full rounded-lg border-2 border-rice-peach bg-white px-4 text-3xl font-black"
                  inputMode="decimal"
                  min={1}
                  type="number"
                  value={settings[field.key]}
                  onChange={(event) => updateSetting(field.key, Number(event.target.value), field.fallback)}
                />
              </label>
            ))}
          </div>
        </details>
      </div>
    </main>
  );
}

function ResultCard({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-lg border-2 border-rice-peach bg-white p-4">
      <p className="text-lg font-bold text-stone-700">{label}</p>
      <p className="mt-1 text-4xl font-black leading-tight text-rice-ink">{value}</p>
    </div>
  );
}
