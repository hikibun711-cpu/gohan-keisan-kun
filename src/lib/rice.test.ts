import { describe, expect, it } from "vitest";
import { calculateRice, DEFAULT_SETTINGS } from "./rice";

describe("calculateRice", () => {
  it("人数から必要量と合数を計算する", () => {
    const result = calculateRice(
      {
        children: 30,
        adults: 30,
        extras: 5
      },
      DEFAULT_SETTINGS
    );

    expect(result.totalGrams).toBe(11200);
    expect(result.go).toBeCloseTo(33.939);
    expect(result.goWithFivePercent).toBeCloseTo(35.636);
    expect(result.goWithTenPercent).toBeCloseTo(37.333);
    expect(result.recommendedGo).toBe(38);
    expect(result.summary).toBe("子供30人、大人30人、当日追加5人");
  });

  it("空欄やマイナス値を安全な値に丸める", () => {
    const result = calculateRice(
      {
        children: -3,
        adults: Number.NaN,
        extras: 2.8
      },
      {
        childGrams: 140,
        adultGrams: 200,
        extraGrams: 200,
        gramsPerGo: 0
      }
    );

    expect(result.totalGrams).toBe(400);
    expect(result.go).toBeCloseTo(1.212);
    expect(result.recommendedGo).toBe(2);
    expect(result.summary).toBe("子供0人、大人0人、当日追加2人");
  });
});
