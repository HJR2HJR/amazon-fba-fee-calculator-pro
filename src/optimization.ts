import { CalculationResult, COUNTRIES, LengthUnit, ProductDimensions, WeightUnit } from "./types";
import { calculateFbaFee } from "./calculator";

const CM_TO_IN = 0.393701;
const KG_TO_LB = 2.20462;
const SIZE_CRITICAL_CM = 3;
const WEIGHT_CRITICAL_KG = 1;
const SIZE_STEP_CM = 0.1;

const EU_COUNTRIES = new Set(["UK", "DE", "FR", "IT", "ES", "NL", "PL", "BE", "SE"]);
const US_RATE_TO_CNY = COUNTRIES.find((c) => c.code === "US")?.exchangeRate ?? 7.23;

const SIZE_TIER_ZH: Record<string, string> = {
  "Small Standard": "小号标准尺寸",
  "Large Standard": "大号标准尺寸",
  "Small Oversize": "小号大件",
  "Medium Oversize": "中号大件",
  "Large Oversize": "大号大件",
  "Special Oversize": "特大号商品",
  "Extra Large (0-50lb)": "超大件 (0-50lb)",
  "Extra Large (50-70lb)": "超大件 (50-70lb)",
  "Extra Large (70-150lb)": "超大件 (70-150lb)",
  "Extra Large (150lb+)": "超大件 (150lb+)",
  "Small Envelope": "小号信封",
  "Standard Envelope": "标准信封",
  "Large Envelope": "大号信封",
  "Parcel": "包裹",
  "Small Oversize (AU)": "小号大件",
  "Standard Oversize (AU)": "标准大件",
  "Large Oversize (AU)": "大号大件",
  "Special Oversize (AU)": "特殊大件",
  "极轻信封": "极轻信封",
  "轻型信封": "轻型信封",
  "标准信封": "标准信封",
  "大信封": "大信封",
  "大号信封": "大号信封",
  "特大号信封": "特大号信封",
  "超大信封": "超大信封",
  "小包裹": "小包裹",
  "小号包裹 1": "小号包裹 1",
  "小号包裹 2": "小号包裹 2",
  "小号包裹 3": "小号包裹 3",
  "中号包裹 1": "中号包裹 1",
  "中号包裹 2": "中号包裹 2",
  "大号包裹 1": "大号包裹 1",
  "标准包裹": "标准包裹",
  "小号大件": "小号大件",
  "小号超标准": "小号超标准",
  "轻型标准大件": "轻型标准大件",
  "轻型标准超标准": "轻型标准超标准",
  "重型标准大件": "重型标准大件",
  "重型标准超标准": "重型标准超标准",
  "大型标准大件": "大型标准大件",
  "大号标准超标准": "大号标准超标准",
  "超大件": "超大件",
  "特大号超标准": "特大号超标准",
  "重型大件": "重型大件",
  "极重超标准": "极重超标准",
  "特殊大件": "特殊大件",
  "特殊超标准": "特殊超标准",
};

type SizeKey = "length" | "width" | "height";

function toLocalFee(amount: number, countryCode: string): number {
  if (countryCode === "US" || countryCode === "AU" || countryCode === "CA" || EU_COUNTRIES.has(countryCode)) return amount;
  const country = COUNTRIES.find((c) => c.code === countryCode);
  if (!country?.exchangeRate) return amount;
  return (amount * US_RATE_TO_CNY) / country.exchangeRate;
}

function roundTo(value: number, step: number): number {
  return Math.round(value / step) * step;
}

function floorTo(value: number, step: number): number {
  return Math.floor(value / step) * step;
}

function toCm(value: number, unit: LengthUnit): number {
  return unit === "cm" ? value : value / CM_TO_IN;
}

function fromCm(valueCm: number, unit: LengthUnit): number {
  return unit === "cm" ? valueCm : valueCm * CM_TO_IN;
}

function lbToInputWeight(lb: number, unit: WeightUnit): number {
  switch (unit) {
    case "lb":
      return lb;
    case "oz":
      return lb * 16;
    case "kg":
      return lb / KG_TO_LB;
    case "g":
      return (lb / KG_TO_LB) * 1000;
  }
}

function getDimensionalDivisor(countryCode: string): { system: "in" | "cm"; divisor: number } {
  if (countryCode === "US") return { system: "in", divisor: 139 };
  if (countryCode === "AU") return { system: "cm", divisor: 4000 };
  return { system: "cm", divisor: 5000 };
}

function sizeTierZh(sizeTier: string): string {
  const translated = SIZE_TIER_ZH[sizeTier] || sizeTier;
  return translated.replace(/\s*\(AU\)$/, "");
}

function getSearchStep(sizeTier: string): number {
  if (sizeTier.includes("Oversize") || sizeTier.includes("Extra Large")) return 1;
  return 0.25;
}

function formatDims(input: ProductDimensions): string {
  const u = input.lengthUnit;
  const fmt = (n: number) => (Number.isFinite(n) ? n.toFixed(1) : String(n));
  return `${fmt(input.length)} × ${fmt(input.width)} × ${fmt(input.height)} ${u}`;
}

function formatWeightInput(input: ProductDimensions, actualLb: number): string {
  const fmt = (n: number) => (Number.isFinite(n) ? n.toFixed(2) : String(n));
  return `${input.weight} ${input.weightUnit} (${fmt(actualLb)} lb)`;
}

function applyDeltaCm(input: ProductDimensions, key: SizeKey, deltaCm: number): ProductDimensions {
  const currentCm = toCm(input[key], input.lengthUnit);
  const nextCm = Math.max(0.1, currentCm - deltaCm);
  return {
    ...input,
    [key]: fromCm(nextCm, input.lengthUnit),
  } as ProductDimensions;
}

function recommendDimsByReducingShortestSide(
  input: ProductDimensions,
  countryCode: string,
  targetDimWeightLb: number
): ProductDimensions {
  const { system, divisor } = getDimensionalDivisor(countryCode);

  const lengthCm = toCm(input.length, input.lengthUnit);
  const widthCm = toCm(input.width, input.lengthUnit);
  const heightCm = toCm(input.height, input.lengthUnit);

  const dimsCm = [lengthCm, widthCm, heightCm];
  const minIndex = dimsCm.indexOf(Math.min(...dimsCm));
  const keepIndices = [0, 1, 2].filter((i) => i !== minIndex);

  let targetVolumeCm3 = 0;
  if (system === "in") {
    const targetVolumeIn3 = targetDimWeightLb * divisor;
    targetVolumeCm3 = targetVolumeIn3 * Math.pow(2.54, 3);
  } else {
    targetVolumeCm3 = (targetDimWeightLb / KG_TO_LB) * divisor;
  }

  const keepProduct = dimsCm[keepIndices[0]] * dimsCm[keepIndices[1]];
  const minSideTargetCm = keepProduct > 0 ? targetVolumeCm3 / keepProduct : dimsCm[minIndex];

  const minClampCm = 0.1;
  const epsilonCm = 0.05;
  const newMinCm = Math.max(minClampCm, Math.min(dimsCm[minIndex], minSideTargetCm - epsilonCm));

  const nextCm = [...dimsCm];
  nextCm[minIndex] = newMinCm;

  return {
    ...input,
    length: fromCm(nextCm[0], input.lengthUnit),
    width: fromCm(nextCm[1], input.lengthUnit),
    height: fromCm(nextCm[2], input.lengthUnit),
  };
}

function findCheaperViaSize(
  input: ProductDimensions,
  countryCode: string,
  currentRaw: CalculationResult,
  currentFee: number,
  feeTransform: (amount: number) => number
): null | { targetShippingWeightLb: number; recommended: ProductDimensions; next: CalculationResult } {
  const actualLb = currentRaw.internal.weightLb;
  const dimLb = currentRaw.dimensionalWeight;

  if (dimLb <= actualLb + 1e-6) return null;

  const step = getSearchStep(currentRaw.sizeTier);
  const start = floorTo(Math.max(actualLb, currentRaw.shippingWeight) - step, step);

  for (let target = start; target >= actualLb; target -= step) {
    if (actualLb > target) continue;
    const recommended = recommendDimsByReducingShortestSide(input, countryCode, target);
    const nextRaw = calculateFbaFee(recommended, countryCode);
    const nextFee = feeTransform(nextRaw.fbaFee);
    if (nextRaw.sizeTier !== currentRaw.sizeTier && nextFee + 1e-6 < currentFee) {
      return { targetShippingWeightLb: roundTo(target, step), recommended, next: nextRaw };
    }
  }

  return null;
}

function findCheaperViaWeight(
  input: ProductDimensions,
  countryCode: string,
  currentRaw: CalculationResult,
  currentFee: number,
  feeTransform: (amount: number) => number
): null | { targetShippingWeightLb: number; targetWeightInput: number; next: CalculationResult } {
  const actualLb = currentRaw.internal.weightLb;
  const dimLb = currentRaw.dimensionalWeight;

  if (actualLb <= dimLb + 1e-6) return null;

  const step = getSearchStep(currentRaw.sizeTier);
  const start = floorTo(actualLb - step, step);

  for (let target = start; target >= dimLb; target -= step) {
    const targetWeightInput = lbToInputWeight(target, input.weightUnit);
    const nextRaw = calculateFbaFee({ ...input, weight: targetWeightInput }, countryCode);
    const nextFee = feeTransform(nextRaw.fbaFee);
    if (nextRaw.sizeTier !== currentRaw.sizeTier && nextFee + 1e-6 < currentFee) {
      return { targetShippingWeightLb: roundTo(target, step), targetWeightInput, next: nextRaw };
    }
  }

  return null;
}

function feeDeltaForMinusOneCm(
  input: ProductDimensions,
  countryCode: string,
  currentFee: number,
  feeTransform: (amount: number) => number
) {
  const deltaInInputUnit = input.lengthUnit === "cm" ? 1 : 1 * CM_TO_IN;
  const minSide = input.lengthUnit === "cm" ? 0.1 : 0.1 * CM_TO_IN;

  const make = (key: SizeKey): ProductDimensions => ({
    ...input,
    [key]: Math.max(minSide, (input as any)[key] - deltaInInputUnit),
  });

  const feeL = feeTransform(calculateFbaFee(make("length"), countryCode).fbaFee);
  const feeW = feeTransform(calculateFbaFee(make("width"), countryCode).fbaFee);
  const feeH = feeTransform(calculateFbaFee(make("height"), countryCode).fbaFee);

  return {
    length: Math.max(0, currentFee - feeL),
    width: Math.max(0, currentFee - feeW),
    height: Math.max(0, currentFee - feeH),
  };
}

function computeVolumes(input: ProductDimensions, countryCode: string) {
  const { system, divisor } = getDimensionalDivisor(countryCode);

  const lengthCm = toCm(input.length, input.lengthUnit);
  const widthCm = toCm(input.width, input.lengthUnit);
  const heightCm = toCm(input.height, input.lengthUnit);
  const volCm3 = lengthCm * widthCm * heightCm;

  if (system === "in") {
    const volIn3 = volCm3 / Math.pow(2.54, 3);
    return { system, divisor, currentVol: volIn3, unit: "in³" as const };
  }
  return { system, divisor, currentVol: volCm3, unit: "cm³" as const };
}

function findSizeCriticalHits(
  input: ProductDimensions,
  countryCode: string,
  currentRaw: CalculationResult,
  currentFee: number,
  feeTransform: (amount: number) => number
) {
  const hits: Array<{ key: SizeKey; deltaCm: number; targetTier: string; nextFee: number }> = [];
  const baseTier = currentRaw.sizeTier;

  const keys: SizeKey[] = ["length", "width", "height"];
  for (const key of keys) {
    for (let delta = SIZE_STEP_CM; delta <= SIZE_CRITICAL_CM + 1e-6; delta += SIZE_STEP_CM) {
      const nextInput = applyDeltaCm(input, key, delta);
      const nextRaw = calculateFbaFee(nextInput, countryCode);
      const nextFee = feeTransform(nextRaw.fbaFee);
      if (nextRaw.sizeTier !== baseTier) {
        hits.push({ key, deltaCm: Number(delta.toFixed(1)), targetTier: nextRaw.sizeTier, nextFee });
        break;
      }
    }
  }

  return hits;
}

export function buildOptimizationReportForResult(result: CalculationResult): string {
  const countryCode = result.countryCode || "US";
  const countryLabel = result.country || countryCode;
  const symbol = result.symbol || "$";

  const currentRaw = calculateFbaFee(result.input, countryCode);
  const expectedConverted = toLocalFee(currentRaw.fbaFee, countryCode);
  const isConvertedLikeMultiCountry = Math.abs(expectedConverted - result.fbaFee) < 0.01;
  const feeTransform = (amount: number) => (isConvertedLikeMultiCountry ? toLocalFee(amount, countryCode) : amount);
  const currentFee = result.fbaFee;

  const actualLb = currentRaw.internal.weightLb;
  const dimLb = currentRaw.dimensionalWeight;
  const shippingLb = Math.max(actualLb, dimLb);

  const isVolumeDominant = dimLb > actualLb + 1e-6;
  const coreFactor = isVolumeDominant ? "体积重量" : "实际重量";

  const viaSize = findCheaperViaSize(result.input, countryCode, currentRaw, currentFee, feeTransform);
  const viaWeight = findCheaperViaWeight(result.input, countryCode, currentRaw, currentFee, feeTransform);

  const volumeInfo = computeVolumes(result.input, countryCode);
  const currentVol = volumeInfo.currentVol;
  let targetVol: number | null = null;
  let volDiff = 0;
  let volDiffPercent = 0;

  if (viaSize) {
    if (volumeInfo.system === "in") {
      targetVol = viaSize.targetShippingWeightLb * volumeInfo.divisor;
    } else {
      targetVol = (viaSize.targetShippingWeightLb / KG_TO_LB) * volumeInfo.divisor;
    }
    volDiff = Math.max(0, currentVol - targetVol);
    volDiffPercent = currentVol > 0 ? (volDiff / currentVol) * 100 : 0;
  }

  const sizeCriticalHits = findSizeCriticalHits(result.input, countryCode, currentRaw, currentFee, feeTransform);
  const sizeCriticalBest =
    sizeCriticalHits.length > 0
      ? [...sizeCriticalHits].sort((a, b) => a.deltaCm - b.deltaCm || a.nextFee - b.nextFee)[0]
      : null;

  const sizeCriticalText =
    sizeCriticalHits.length > 0
      ? sizeCriticalHits
          .map((hit) => {
            const label = hit.key === "length" ? "长" : hit.key === "width" ? "宽" : "高";
            return `${label} ${hit.deltaCm.toFixed(1)}cm → ${sizeTierZh(hit.targetTier)}`;
          })
          .join("；")
      : "无";

  const weightCriticalText = (() => {
    if (!viaWeight) return "无";
    const deltaKg = (actualLb - viaWeight.targetShippingWeightLb) / KG_TO_LB;
    if (deltaKg <= WEIGHT_CRITICAL_KG + 1e-6) {
      return `需减重 ${deltaKg.toFixed(2)} kg → ${sizeTierZh(viaWeight.next.sizeTier)}`;
    }
    return "无";
  })();

  const lines: string[] = [
    `【${countryLabel}】FBA 优化分析`,
    `当前包装尺寸：${formatDims(result.input)}`,
    `实际重量：${formatWeightInput(result.input, actualLb)}`,
    `体积重量：${dimLb.toFixed(2)} lb`,
    `发货重量：${shippingLb.toFixed(2)} lb`,
    `当前尺寸档位：${sizeTierZh(currentRaw.sizeTier)}`,
    `当前FBA配送费：${symbol}${currentFee.toFixed(2)}`,
    `决定当前费用的核心因素：${coreFactor}`,
    isVolumeDominant
      ? "若体积重量更高：说明该商品为体积型产品，应优先减少包装尺寸"
      : "若实际重量更高：说明该商品为重量型产品，应优先减少商品重量",
  ];

  if (viaSize) {
    lines.push(
      `体积重降档：需将体积重从 ${dimLb.toFixed(2)} lb 降至 ≤ ${viaSize.targetShippingWeightLb.toFixed(2)} lb，可降至 ${sizeTierZh(viaSize.next.sizeTier)}`
    );
  } else {
    lines.push("体积重降档：当前无法触发更低费用档位");
  }

  lines.push(`当前体积：${currentVol.toFixed(0)} ${volumeInfo.unit}`);
  if (targetVol !== null) {
    lines.push(`目标最大体积：${targetVol.toFixed(0)} ${volumeInfo.unit}`);
    lines.push(`需要减少体积：${volDiff.toFixed(0)} ${volumeInfo.unit}（约 ${volDiffPercent.toFixed(1)}%）`);
  } else {
    lines.push("目标最大体积：无（当前条件无法通过体积降档）");
    lines.push("需要减少体积：无");
  }

  if (viaWeight) {
    lines.push(
      `实际重降档：需将实际重量从 ${actualLb.toFixed(2)} lb 降至 ≤ ${viaWeight.targetShippingWeightLb.toFixed(2)} lb（≈ ${viaWeight.targetWeightInput.toFixed(2)} ${result.input.weightUnit}），可降至 ${sizeTierZh(viaWeight.next.sizeTier)}`
    );
  } else {
    lines.push("实际重降档：当前无法触发更低费用档位");
  }

  lines.push(`尺寸临界(3cm)：${sizeCriticalText}`);
  lines.push(`重量临界(1kg)：${weightCriticalText}`);

  const baseForRecommendation = sizeCriticalBest ? applyDeltaCm(result.input, sizeCriticalBest.key, sizeCriticalBest.deltaCm) : result.input;

  let recommendationInput: ProductDimensions | null = null;
  if (viaSize) {
    recommendationInput = recommendDimsByReducingShortestSide(baseForRecommendation, countryCode, viaSize.targetShippingWeightLb);
  } else if (sizeCriticalBest) {
    recommendationInput = baseForRecommendation;
  }

  if (recommendationInput) {
    const optimizedRaw = calculateFbaFee(recommendationInput, countryCode);
    const optimizedFee = feeTransform(optimizedRaw.fbaFee);
    const savings = Math.max(0, currentFee - optimizedFee);
    lines.push(`推荐优化尺寸：${formatDims(recommendationInput)}`);
    lines.push(`优化后体积重量：${optimizedRaw.dimensionalWeight.toFixed(2)} lb`);
    lines.push(`优化后尺寸档位：${sizeTierZh(optimizedRaw.sizeTier)}`);
    lines.push(`优化后FBA配送费：${symbol}${optimizedFee.toFixed(2)}`);
    lines.push(`预计节省费用：${symbol}${savings.toFixed(2)} / 件`);
  } else {
    lines.push("推荐优化尺寸：无（当前尺寸调整无法触发更低费用档位）");
  }

  const deltas = feeDeltaForMinusOneCm(result.input, countryCode, currentFee, feeTransform);
  lines.push("若无法降低档位，可参考以下尺寸优化性价比（减少 1cm 的费用变化，其他条件不变）：");
  lines.push(`长度减少1cm → FBA费用减少 ${symbol}${deltas.length.toFixed(2)}`);
  lines.push(`宽度减少1cm → FBA费用减少 ${symbol}${deltas.width.toFixed(2)}`);
  lines.push(`高度减少1cm → FBA费用减少 ${symbol}${deltas.height.toFixed(2)}`);

  return lines.join("\n");
}

export function buildOptimizationReport(results: CalculationResult[]): string {
  return results.map((r) => buildOptimizationReportForResult(r)).join("\n\n");
}
