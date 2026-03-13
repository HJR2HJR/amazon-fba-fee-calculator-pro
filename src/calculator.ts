import { CalculationResult, ProductDimensions, SizeTier, InternalDimensions, LengthUnit, WeightUnit, COUNTRIES } from "./types";

/**
 * Amazon FBA Fee Calculation Logic (US 2026 Standards)
 * Handles dynamic unit conversion
 */

const CM_TO_IN = 0.393701;
const KG_TO_LB = 2.20462;
const OZ_TO_LB = 0.0625;
const G_TO_LB = 0.00220462;

function convertToInches(value: number, unit: LengthUnit): number {
  return unit === "cm" ? value * CM_TO_IN : value;
}

function convertToPounds(value: number, unit: WeightUnit): number {
  switch (unit) {
    case "kg": return value * KG_TO_LB;
    case "g": return value * G_TO_LB;
    case "oz": return value * OZ_TO_LB;
    case "lb": return value;
    default: return value;
  }
}

export function calculateAUFbaFee(dims: ProductDimensions): CalculationResult {
  const { length, width, height, weight, price, lengthUnit, weightUnit } = dims;

  // Convert to CM and KG for AU logic
  const lengthCm = lengthUnit === "cm" ? length : length / CM_TO_IN;
  const widthCm = lengthUnit === "cm" ? width : width / CM_TO_IN;
  const heightCm = lengthUnit === "cm" ? height : height / CM_TO_IN;

  let weightKg = 0;
  switch (weightUnit) {
    case "kg": weightKg = weight; break;
    case "g": weightKg = weight / 1000; break;
    case "lb": weightKg = weight / KG_TO_LB; break;
    case "oz": weightKg = (weight * OZ_TO_LB) / KG_TO_LB; break;
  }

  const sorted = [lengthCm, widthCm, heightCm].sort((a, b) => b - a);
  const longest = sorted[0];
  const median = sorted[1];
  const shortest = sorted[2];

  const volumetricWeightKg = (lengthCm * widthCm * heightCm) / 4000;
  const weightG = weightKg * 1000;

  let sizeTier = "Parcel";
  let shippingWeightKg = weightKg;
  let isEnvelope = false;

  // Determine Size Tier
  if (longest <= 20 && median <= 15 && shortest <= 1 && weightG <= 75) {
    sizeTier = "小号信封";
    isEnvelope = true;
  } else if (longest <= 33 && median <= 23 && shortest <= 2.5 && weightG <= 475) {
    sizeTier = "标准信封";
    isEnvelope = true;
  } else if (longest <= 33 && median <= 23 && shortest <= 5 && weightG <= 975) {
    sizeTier = "大号信封";
    isEnvelope = true;
  } else if (longest <= 45 && median <= 34 && shortest <= 20 && weightKg <= 12) {
    sizeTier = "包裹";
  } else if (longest <= 61 && median <= 46 && shortest <= 46 && weightKg <= 2) {
    sizeTier = "小号大件";
  } else if (longest <= 105 && median <= 60 && shortest <= 60 && weightKg <= 22) {
    sizeTier = "标准大件";
  } else if (longest <= 105 && median <= 60 && shortest <= 60 && weightKg <= 35) {
    sizeTier = "大号大件";
  } else {
    sizeTier = "特殊大件";
  }

  // Shipping Weight Logic
  if (!isEnvelope) {
    shippingWeightKg = Math.max(weightKg, volumetricWeightKg);
  }
  const shippingWeightG = shippingWeightKg * 1000;

  let fbaFee = 0;
  const isHighPrice = price >= 13;

  // surcharge for "特大号件" (US only) based on dimensional rules
  // determine if the package meets the special oversize criteria:
  // longest side > 96 in OR length+girth > 130 in, and weight ≤ 150 lb
  const lengthIn = longest * CM_TO_IN;
  const girthIn = 2 * (median + shortest) * CM_TO_IN;
  const shippingWeightLb = shippingWeightKg * KG_TO_LB;
  let specialOversizeSurcharge = 0;
  if ((lengthIn > 96 || lengthIn + girthIn > 130) && shippingWeightLb <= 150) {
    if (shippingWeightLb <= 50) specialOversizeSurcharge = 17;
    else if (shippingWeightLb <= 70) specialOversizeSurcharge = 21;
    else specialOversizeSurcharge = 25;
  }

  if (sizeTier === "小号信封") {
    fbaFee = isHighPrice ? 4.55 : 3.64;
  } else if (sizeTier === "标准信封") {
    if (weightG <= 75) fbaFee = isHighPrice ? 4.58 : 3.67;
    else if (weightG <= 225) fbaFee = isHighPrice ? 5.26 : 4.35;
    else fbaFee = isHighPrice ? 5.61 : 4.70;
  } else if (sizeTier === "大号信封") {
    if (weightG <= 225) fbaFee = isHighPrice ? 6.78 : 5.87;
    else if (weightG <= 475) fbaFee = isHighPrice ? 7.02 : 6.11;
    else fbaFee = isHighPrice ? 8.29 : 7.38;
  } else if (sizeTier === "包裹") {
    if (shippingWeightG <= 250) fbaFee = isHighPrice ? 7.34 : 6.43;
    else if (shippingWeightG <= 500) fbaFee = isHighPrice ? 7.64 : 6.73;
    else if (shippingWeightG <= 1000) fbaFee = isHighPrice ? 9.22 : 8.31;
    else if (shippingWeightG <= 1500) fbaFee = isHighPrice ? 9.68 : 8.77;
    else if (shippingWeightG <= 2000) fbaFee = isHighPrice ? 9.81 : 8.90;
    else if (shippingWeightG <= 3000) fbaFee = isHighPrice ? 9.86 : 8.95;
    else if (shippingWeightG <= 4000) fbaFee = isHighPrice ? 10.18 : 9.27;
    else if (shippingWeightG <= 5000) fbaFee = isHighPrice ? 10.19 : 9.28;
    else if (shippingWeightG <= 6000) fbaFee = isHighPrice ? 11.10 : 10.19;
    else if (shippingWeightG <= 7000) fbaFee = isHighPrice ? 11.26 : 10.35;
    else if (shippingWeightG <= 8000) fbaFee = isHighPrice ? 11.26 : 10.35;
    else if (shippingWeightG <= 9000) fbaFee = isHighPrice ? 11.27 : 10.36;
    else if (shippingWeightG <= 10000) fbaFee = isHighPrice ? 11.27 : 10.36;
    else if (shippingWeightG <= 11000) fbaFee = isHighPrice ? 13.80 : 12.89;
    else fbaFee = isHighPrice ? 13.93 : 13.02;
  } else if (sizeTier === "小号大件") {
    if (shippingWeightG <= 1000) fbaFee = isHighPrice ? 9.94 : 9.03;
    else if (shippingWeightG <= 1250) fbaFee = isHighPrice ? 10.41 : 9.50;
    else if (shippingWeightG <= 1500) fbaFee = isHighPrice ? 10.65 : 9.74;
    else if (shippingWeightG <= 1750) fbaFee = isHighPrice ? 10.66 : 9.75;
    else if (shippingWeightG <= 2000) fbaFee = isHighPrice ? 10.66 : 9.75;
    else {
      const base = isHighPrice ? 11.43 : 10.52;
      fbaFee = base + Math.max(0, Math.ceil(shippingWeightKg - 2)) * 0.01;
    }
  } else if (sizeTier === "标准大件") {
    if (shippingWeightG <= 1000) fbaFee = isHighPrice ? 12.30 : 11.39;
    else if (shippingWeightG <= 2000) fbaFee = isHighPrice ? 12.95 : 12.04;
    else if (shippingWeightG <= 3000) fbaFee = isHighPrice ? 13.04 : 12.13;
    else if (shippingWeightG <= 4000) fbaFee = isHighPrice ? 13.18 : 12.27;
    else if (shippingWeightG <= 5000) fbaFee = isHighPrice ? 13.41 : 12.50;
    else if (shippingWeightG <= 6000) fbaFee = isHighPrice ? 14.31 : 13.40;
    else if (shippingWeightG <= 7000) fbaFee = isHighPrice ? 14.46 : 13.55;
    else if (shippingWeightG <= 8000) fbaFee = isHighPrice ? 14.48 : 13.57;
    else if (shippingWeightG <= 9000) fbaFee = isHighPrice ? 14.52 : 13.61;
    else if (shippingWeightG <= 10000) fbaFee = isHighPrice ? 14.52 : 13.61;
    else if (shippingWeightG <= 15000) fbaFee = isHighPrice ? 15.86 : 14.95;
    else if (shippingWeightG <= 20000) fbaFee = isHighPrice ? 16.42 : 15.51;
    else if (shippingWeightG <= 22000) fbaFee = isHighPrice ? 16.42 : 15.51;
    else {
      const base = isHighPrice ? 19.39 : 18.48;
      fbaFee = base + Math.max(0, Math.ceil(shippingWeightKg - 22)) * 0.01;
    }
  } else if (sizeTier === "大号大件") {
    if (shippingWeightG <= 5000) fbaFee = isHighPrice ? 17.80 : 16.89;
    else if (shippingWeightG <= 10000) fbaFee = isHighPrice ? 19.35 : 18.44;
    else if (shippingWeightG <= 15000) fbaFee = isHighPrice ? 21.15 : 20.24;
    else if (shippingWeightG <= 20000) fbaFee = isHighPrice ? 21.48 : 20.57;
    else if (shippingWeightG <= 25000) fbaFee = isHighPrice ? 22.52 : 21.61;
    else if (shippingWeightG <= 30000) fbaFee = isHighPrice ? 26.88 : 25.97;
    else if (shippingWeightG <= 35000) fbaFee = isHighPrice ? 26.91 : 26.00;
    else {
      const base = isHighPrice ? 38.59 : 37.68;
      fbaFee = base + Math.max(0, Math.ceil(shippingWeightKg - 35)) * 0.10;
    }
  } else if (sizeTier === "特殊大件") {
    if (shippingWeightG <= 35000) {
      fbaFee = isHighPrice ? 90.00 : 89.09;
    } else {
      const base = isHighPrice ? 90.00 : 89.09;
      fbaFee = base + Math.max(0, Math.ceil(shippingWeightKg - 35)) * 0.10;
    }
  }

  // add surcharge if applicable
  fbaFee += specialOversizeSurcharge;

  return {
    id: Math.random().toString(36).substr(2, 9),
    input: dims,
    internal: {
      lengthIn: lengthCm * CM_TO_IN,
      widthIn: widthCm * CM_TO_IN,
      heightIn: heightCm * CM_TO_IN,
      weightLb: weightKg * KG_TO_LB,
      price
    },
    sizeTier,
    girth: 2 * (median + shortest),
    lengthPlusGirth: longest + 2 * (median + shortest),
    dimensionalWeight: volumetricWeightKg * KG_TO_LB,
    shippingWeight: shippingWeightKg * KG_TO_LB,
    fbaFee: Number(fbaFee.toFixed(2)),
    peakFbaFee: Number(fbaFee.toFixed(2)), // AU has no peak season
  };
}

export function calculateCAFbaFee(dims: ProductDimensions): CalculationResult {
  const { length, width, height, weight, price, lengthUnit, weightUnit } = dims;

  // Convert to CM and KG for CA logic
  const lengthCm = lengthUnit === "cm" ? length : length / CM_TO_IN;
  const widthCm = lengthUnit === "cm" ? width : width / CM_TO_IN;
  const heightCm = lengthUnit === "cm" ? height : height / CM_TO_IN;

  let weightKg = 0;
  switch (weightUnit) {
    case "kg": weightKg = weight; break;
    case "g": weightKg = weight / 1000; break;
    case "lb": weightKg = weight / KG_TO_LB; break;
    case "oz": weightKg = (weight * OZ_TO_LB) / KG_TO_LB; break;
  }

  const sorted = [lengthCm, widthCm, heightCm].sort((a, b) => b - a);
  const longest = sorted[0];
  const median = sorted[1];
  const shortest = sorted[2];

  const weightG = weightKg * 1000;
  const girth = 2 * (median + shortest);
  const lengthPlusGirth = longest + girth;
  const dimensionalWeightKg = (lengthCm * widthCm * heightCm) / 5000;

  let sizeTier = "Standard";
  let isEnvelope = false;

  // Determine Size Tier (Based on image provided)
  if (weightG <= 500 && longest <= 38 && median <= 27 && shortest <= 2) {
    sizeTier = "信封";
    isEnvelope = true;
  } else if (weightKg <= 9 && longest <= 45 && median <= 35 && shortest <= 20) {
    sizeTier = "标准尺寸";
  } else if (weightKg <= 32 && longest <= 152 && median <= 76 && lengthPlusGirth <= 330) {
    sizeTier = "小号大件";
  } else if (weightKg <= 68 && longest <= 270 && lengthPlusGirth <= 330) {
    sizeTier = "中号大件";
  } else if (weightKg <= 68 && longest <= 270 && lengthPlusGirth <= 419) {
    sizeTier = "大号大件";
  } else {
    sizeTier = "特殊大件";
  }

  // Shipping Weight: Greater of actual or dimensional weight for Standard and Oversize
  let shippingWeightKg = weightKg;
  if (!isEnvelope) {
    shippingWeightKg = Math.max(weightKg, dimensionalWeightKg);
  }
  const shippingWeightG = shippingWeightKg * 1000;

  let fbaFee = 0;
  let peakFbaFee = 0;

  if (sizeTier === "信封") {
    if (shippingWeightG <= 100) { fbaFee = 4.46; peakFbaFee = 4.73; }
    else if (shippingWeightG <= 200) { fbaFee = 4.71; peakFbaFee = 4.99; }
    else if (shippingWeightG <= 300) { fbaFee = 5.01; peakFbaFee = 5.31; }
    else if (shippingWeightG <= 400) { fbaFee = 5.28; peakFbaFee = 5.60; }
    else { fbaFee = 5.62; peakFbaFee = 5.95; }
  } else if (sizeTier === "标准尺寸") {
    if (shippingWeightG <= 100) { fbaFee = 5.92; peakFbaFee = 6.28; }
    else if (shippingWeightG <= 200) { fbaFee = 6.12; peakFbaFee = 6.49; }
    else if (shippingWeightG <= 300) { fbaFee = 6.36; peakFbaFee = 6.74; }
    else if (shippingWeightG <= 400) { fbaFee = 6.73; peakFbaFee = 7.13; }
    else if (shippingWeightG <= 500) { fbaFee = 7.23; peakFbaFee = 7.65; }
    else if (shippingWeightG <= 600) { fbaFee = 7.40; peakFbaFee = 7.84; }
    else if (shippingWeightG <= 700) { fbaFee = 7.71; peakFbaFee = 8.17; }
    else if (shippingWeightG <= 800) { fbaFee = 7.95; peakFbaFee = 8.43; }
    else if (shippingWeightG <= 900) { fbaFee = 8.25; peakFbaFee = 8.74; }
    else if (shippingWeightG <= 1000) { fbaFee = 8.49; peakFbaFee = 8.99; }
    else if (shippingWeightG <= 1100) { fbaFee = 8.58; peakFbaFee = 9.10; }
    else if (shippingWeightG <= 1200) { fbaFee = 8.84; peakFbaFee = 9.37; }
    else if (shippingWeightG <= 1300) { fbaFee = 9.04; peakFbaFee = 9.58; }
    else if (shippingWeightG <= 1400) { fbaFee = 9.29; peakFbaFee = 9.85; }
    else if (shippingWeightG <= 1500) { fbaFee = 9.60; peakFbaFee = 10.17; }
    else {
      const extraG = Math.max(0, shippingWeightG - 1500);
      const extraUnits = Math.ceil(extraG / 100);
      fbaFee = 10.32 + extraUnits * 0.09;
      peakFbaFee = 11.00 + extraUnits * 0.09;
    }
  } else if (sizeTier === "小号大件") {
    const extraG = Math.max(0, shippingWeightG - 500);
    const extraUnits = Math.ceil(extraG / 500);
    fbaFee = 15.43 + extraUnits * 0.46;
    peakFbaFee = 16.77 + extraUnits * 0.46;
  } else if (sizeTier === "中号大件") {
    const extraG = Math.max(0, shippingWeightG - 500);
    const extraUnits = Math.ceil(extraG / 500);
    fbaFee = 37.78 + extraUnits * 0.52;
    peakFbaFee = 41.64 + extraUnits * 0.52;
  } else if (sizeTier === "大号大件") {
    const extraG = Math.max(0, shippingWeightG - 500);
    const extraUnits = Math.ceil(extraG / 500);
    fbaFee = 82.20 + extraUnits * 0.58;
    peakFbaFee = 89.59 + extraUnits * 0.58;
  } else if (sizeTier === "特殊大件") {
    const extraG = Math.max(0, shippingWeightG - 500);
    const extraUnits = Math.ceil(extraG / 500);
    fbaFee = 150.78 + extraUnits * 0.58;
    peakFbaFee = 166.85 + extraUnits * 0.58;
  }

  return {
    id: Math.random().toString(36).substr(2, 9),
    input: dims,
    internal: {
      lengthIn: lengthCm * CM_TO_IN,
      widthIn: widthCm * CM_TO_IN,
      heightIn: heightCm * CM_TO_IN,
      weightLb: weightKg * KG_TO_LB,
      price
    },
    sizeTier,
    girth: girth * CM_TO_IN,
    lengthPlusGirth: lengthPlusGirth * CM_TO_IN,
    dimensionalWeight: dimensionalWeightKg * KG_TO_LB,
    shippingWeight: shippingWeightKg * KG_TO_LB,
    fbaFee: Number(fbaFee.toFixed(2)),
    peakFbaFee: Number(peakFbaFee.toFixed(2)),
  };
}

export function calculateEUFbaFee(dims: ProductDimensions, countryCode: string): CalculationResult {
  const { length, width, height, weight, price, lengthUnit, weightUnit } = dims;

  // Convert to CM and KG
  const lengthCm = lengthUnit === "cm" ? length : length / CM_TO_IN;
  const widthCm = lengthUnit === "cm" ? width : width / CM_TO_IN;
  const heightCm = lengthUnit === "cm" ? height : height / CM_TO_IN;

  let weightKg = 0;
  switch (weightUnit) {
    case "kg": weightKg = weight; break;
    case "g": weightKg = weight / 1000; break;
    case "lb": weightKg = weight / KG_TO_LB; break;
    case "oz": weightKg = (weight * OZ_TO_LB) / KG_TO_LB; break;
  }

  const sorted = [lengthCm, widthCm, heightCm].sort((a, b) => b - a);
  const longest = sorted[0];
  const median = sorted[1];
  const shortest = sorted[2];

  const weightG = weightKg * 1000;
  const volumetricWeightKg = (lengthCm * widthCm * heightCm) / 5000;
  const lengthPlusGirth = longest + 2 * (median + shortest);

  let sizeTier: SizeTier = "小号包裹 1";
  let isEnvelope = false;
  let isSpecialOversize = false;

  // Determine Size Tier
  if (longest <= 33 && median <= 23 && shortest <= 2.5 && weightG <= 100) {
    sizeTier = "极轻信封";
    isEnvelope = true;
  } else if (longest <= 33 && median <= 23 && shortest <= 2.5 && weightG <= 460) {
    sizeTier = "标准信封";
    isEnvelope = true;
  } else if (longest <= 33 && median <= 23 && shortest <= 4 && weightG <= 960) {
    sizeTier = "大号信封";
    isEnvelope = true;
  } else if (longest <= 33 && median <= 23 && shortest <= 6 && weightG <= 960) {
    sizeTier = "特大号信封";
    isEnvelope = true;
  } else if (longest <= 35 && median <= 25 && shortest <= 12 && weightKg <= 3.9) {
    sizeTier = "小包裹";
  } else if (longest <= 45 && median <= 34 && shortest <= 26 && weightKg <= 11.9) {
    sizeTier = "标准包裹";
  } else if (longest <= 61 && median <= 46 && shortest <= 46 && weightKg <= 1.76) {
    sizeTier = "小号大件";
  } else if (longest <= 101 && median <= 60 && shortest <= 60 && weightKg <= 15) {
    sizeTier = "轻型标准大件";
  } else if (longest <= 101 && median <= 60 && shortest <= 60 && weightKg <= 23) {
    sizeTier = "重型标准大件";
  } else if (longest <= 120 && median <= 60 && shortest <= 60 && weightKg <= 23) {
    sizeTier = "大型标准大件";
  } else if (longest > 120 && longest <= 175 && median <= 60 && shortest <= 60 && weightKg <= 23) {
    sizeTier = "超大件";
  } else if (weightKg <= 31.5 && longest <= 175 && lengthPlusGirth <= 360) {
    sizeTier = "重型大件";
  } else {
    sizeTier = "特殊大件";
    isSpecialOversize = true;
  }

  let shippingWeightKg = weightKg;
  const isParcel = sizeTier.includes("包裹");
  const isOversize = sizeTier.includes("大件");

  // For parcels and standard oversize, use volumetric weight unless it's a special product
  if ((isParcel || (isOversize && !isSpecialOversize)) && !dims.isSpecialProduct) {
    shippingWeightKg = Math.max(weightKg, volumetricWeightKg);
  }

  let fbaFee = 0;
  let peakFbaFee = 0;

  if (isParcel) {
    // UK Standard Parcel (标准包裹) has specific tiers
    if (countryCode === "UK" && sizeTier === "标准包裹") {
      if (shippingWeightKg <= 0.15) fbaFee = 2.28;
      else if (shippingWeightKg <= 0.40) fbaFee = 2.40;
      else if (shippingWeightKg <= 0.90) fbaFee = 2.63;
      else if (shippingWeightKg <= 1.40) fbaFee = 2.88;
      else if (shippingWeightKg <= 1.90) fbaFee = 3.48;
      else if (shippingWeightKg <= 2.90) fbaFee = 3.54;
      else if (shippingWeightKg <= 3.90) fbaFee = 3.54;
      else if (shippingWeightKg <= 5.90) fbaFee = 3.54;
      else if (shippingWeightKg <= 8.90) fbaFee = 3.54;
      else fbaFee = 3.54; // Fallback for heavier standard parcels
    } else {
      // Standard Parcel rates usually have a base weight (e.g., 150g or 300g)
      // For Standard Parcel (标准包裹), base is 300g, base fee is 2.82, inc 0.02 per 100g
      // For others, we'll assume a reasonable base or adjust based on common Amazon rates
      const rates: Record<string, Record<string, { base: number, inc: number, baseWeight: number }>> = {
        "UK": {
          "小号包裹 1": { base: 2.83, inc: 0.02, baseWeight: 0.15 },
          "小号包裹 2": { base: 2.83, inc: 0.02, baseWeight: 0.15 },
          "小号包裹 3": { base: 2.83, inc: 0.02, baseWeight: 0.15 },
          "中号包裹 1": { base: 2.83, inc: 0.02, baseWeight: 0.15 },
          "中号包裹 2": { base: 2.83, inc: 0.02, baseWeight: 0.15 },
          "大号包裹 1": { base: 2.83, inc: 0.02, baseWeight: 0.15 },
          "小包裹": { base: 2.83, inc: 0.02, baseWeight: 0.15 },
          "标准包裹": { base: 2.82, inc: 0.02, baseWeight: 0.30 }, // Fallback if needed
        },
      "DE": {
        "小号包裹 1": { base: 3.30, inc: 0.05, baseWeight: 0.15 },
        "小号包裹 2": { base: 3.30, inc: 0.05, baseWeight: 0.15 },
        "小号包裹 3": { base: 3.30, inc: 0.05, baseWeight: 0.15 },
        "中号包裹 1": { base: 3.30, inc: 0.05, baseWeight: 0.15 },
        "中号包裹 2": { base: 3.30, inc: 0.05, baseWeight: 0.15 },
        "大号包裹 1": { base: 3.30, inc: 0.05, baseWeight: 0.15 },
        "小包裹": { base: 3.30, inc: 0.05, baseWeight: 0.15 },
        "标准包裹": { base: 4.38, inc: 0.08, baseWeight: 0.30 },
      },
      "FR": {
        "小号包裹 1": { base: 4.97, inc: 0.03, baseWeight: 0.15 },
        "小号包裹 2": { base: 4.97, inc: 0.03, baseWeight: 0.15 },
        "小号包裹 3": { base: 4.97, inc: 0.03, baseWeight: 0.15 },
        "中号包裹 1": { base: 4.97, inc: 0.03, baseWeight: 0.15 },
        "中号包裹 2": { base: 4.97, inc: 0.03, baseWeight: 0.15 },
        "大号包裹 1": { base: 4.97, inc: 0.03, baseWeight: 0.15 },
        "小包裹": { base: 4.97, inc: 0.03, baseWeight: 0.15 },
        "标准包裹": { base: 6.25, inc: 0.08, baseWeight: 0.30 },
      },
      "IT": {
        "小号包裹 1": { base: 4.54, inc: 0.02, baseWeight: 0.15 },
        "小号包裹 2": { base: 4.54, inc: 0.02, baseWeight: 0.15 },
        "小号包裹 3": { base: 4.54, inc: 0.02, baseWeight: 0.15 },
        "中号包裹 1": { base: 4.54, inc: 0.02, baseWeight: 0.15 },
        "中号包裹 2": { base: 4.54, inc: 0.02, baseWeight: 0.15 },
        "大号包裹 1": { base: 4.54, inc: 0.02, baseWeight: 0.15 },
        "小包裹": { base: 4.54, inc: 0.02, baseWeight: 0.15 },
        "标准包裹": { base: 5.44, inc: 0.08, baseWeight: 0.30 },
      },
      "ES": {
        "小号包裹 1": { base: 3.55, inc: 0.04, baseWeight: 0.15 },
        "小号包裹 2": { base: 3.55, inc: 0.04, baseWeight: 0.15 },
        "小号包裹 3": { base: 3.55, inc: 0.04, baseWeight: 0.15 },
        "中号包裹 1": { base: 3.55, inc: 0.04, baseWeight: 0.15 },
        "中号包裹 2": { base: 3.55, inc: 0.04, baseWeight: 0.15 },
        "大号包裹 1": { base: 3.55, inc: 0.04, baseWeight: 0.15 },
        "小包裹": { base: 3.55, inc: 0.04, baseWeight: 0.15 },
        "标准包裹": { base: 4.53, inc: 0.11, baseWeight: 0.30 },
      },
      "NL": {
        "小号包裹 1": { base: 3.43, inc: 0.07, baseWeight: 0.15 },
        "小号包裹 2": { base: 3.43, inc: 0.07, baseWeight: 0.15 },
        "小号包裹 3": { base: 3.43, inc: 0.07, baseWeight: 0.15 },
        "中号包裹 1": { base: 3.43, inc: 0.07, baseWeight: 0.15 },
        "中号包裹 2": { base: 3.43, inc: 0.07, baseWeight: 0.15 },
        "大号包裹 1": { base: 3.43, inc: 0.07, baseWeight: 0.15 },
        "小包裹": { base: 3.43, inc: 0.07, baseWeight: 0.15 },
        "标准包裹": { base: 4.15, inc: 0.08, baseWeight: 0.30 },
      },
      "PL": {
        "小号包裹 1": { base: 3.25, inc: 0.01, baseWeight: 0.15 },
        "小号包裹 2": { base: 3.25, inc: 0.01, baseWeight: 0.15 },
        "小号包裹 3": { base: 3.25, inc: 0.01, baseWeight: 0.15 },
        "中号包裹 1": { base: 3.25, inc: 0.01, baseWeight: 0.15 },
        "中号包裹 2": { base: 3.25, inc: 0.01, baseWeight: 0.15 },
        "大号包裹 1": { base: 3.25, inc: 0.01, baseWeight: 0.15 },
        "小包裹": { base: 3.25, inc: 0.01, baseWeight: 0.15 },
        "标准包裹": { base: 3.57, inc: 0.02, baseWeight: 0.30 },
      },
      "BE": {
        "小号包裹 1": { base: 3.48, inc: 0.07, baseWeight: 0.15 },
        "小号包裹 2": { base: 3.48, inc: 0.07, baseWeight: 0.15 },
        "小号包裹 3": { base: 3.48, inc: 0.07, baseWeight: 0.15 },
        "中号包裹 1": { base: 3.48, inc: 0.07, baseWeight: 0.15 },
        "中号包裹 2": { base: 3.48, inc: 0.07, baseWeight: 0.15 },
        "大号包裹 1": { base: 3.48, inc: 0.07, baseWeight: 0.15 },
        "小包裹": { base: 3.48, inc: 0.07, baseWeight: 0.15 },
        "标准包裹": { base: 4.34, inc: 0.08, baseWeight: 0.30 },
      },
      "SE": {
        "小号包裹 1": { base: 40.91, inc: 0.77, baseWeight: 0.15 },
        "小号包裹 2": { base: 40.91, inc: 0.77, baseWeight: 0.15 },
        "小号包裹 3": { base: 40.91, inc: 0.77, baseWeight: 0.15 },
        "中号包裹 1": { base: 40.91, inc: 0.77, baseWeight: 0.15 },
        "中号包裹 2": { base: 40.91, inc: 0.77, baseWeight: 0.15 },
        "大号包裹 1": { base: 40.91, inc: 0.77, baseWeight: 0.15 },
        "小包裹": { base: 40.91, inc: 0.77, baseWeight: 0.15 },
        "标准包裹": { base: 47.18, inc: 0.89, baseWeight: 0.30 },
      },
    };

      const countryRates = rates[countryCode] || rates["DE"];
      const tierRate = countryRates[sizeTier];
      if (tierRate) {
        const additionalWeight = Math.max(0, shippingWeightKg - tierRate.baseWeight);
        const additionalUnits = Math.ceil(additionalWeight * 10); // units of 100g
        fbaFee = tierRate.base + additionalUnits * tierRate.inc;
      }
    }
  } else if (isEnvelope) {
    const envRates: Record<string, Record<string, number>> = {
      "UK": {
        "极轻信封": weightG <= 20 ? 1.83 : weightG <= 40 ? 1.87 : weightG <= 60 ? 1.89 : weightG <= 80 ? 2.07 : 2.08,
        "标准信封": weightG <= 210 ? 2.10 : 2.16,
        "大号信封": 2.72,
        "特大号信封": 2.94,
      },
      "DE": {
        "极轻信封": weightG <= 20 ? 2.33 : weightG <= 40 ? 2.37 : weightG <= 60 ? 2.39 : weightG <= 80 ? 2.52 : 2.54,
        "标准信封": weightG <= 210 ? 2.57 : 2.68,
        "大号信封": 3.04,
        "特大号信封": 3.42,
      },
    };
    const countryEnv = envRates[countryCode] || envRates["DE"];
    fbaFee = countryEnv[sizeTier] || 0;
  } else if (isOversize) {
    const overRates: Record<string, Record<string, { base: number, inc: number, threshold: number }>> = {
      "UK": {
        "小号大件": { base: 3.65, inc: 0.25, threshold: 0.76 },
        "轻型标准大件": { base: 4.67, inc: 0.24, threshold: 0.76 },
        "重型标准大件": { base: 8.28, inc: 0.20, threshold: 15.76 },
        "大型标准大件": { base: 6.20, inc: 0.16, threshold: 0.76 },
        "超大件": { base: 11.53, inc: 0.31, threshold: 0.76 },
        "重型大件": { base: 13.04, inc: 0.09, threshold: 31.5 },
        "特殊大件": { base: 16.22, inc: 0, threshold: 30 },
      },
      "DE": {
        "小号大件": { base: 4.79, inc: 0.48, threshold: 0.76 },
        "轻型标准大件": { base: 4.91, inc: 0.29, threshold: 0.76 },
        "重型标准大件": { base: 9.19, inc: 0.14, threshold: 15.76 },
        "大型标准大件": { base: 6.67, inc: 0.18, threshold: 0.76 },
        "超大件": { base: 9.78, inc: 0.36, threshold: 0.76 },
        "重型大件": { base: 13.00, inc: 0.15, threshold: 31.5 },
        "特殊大件": { base: 21.30, inc: 0, threshold: 30 },
      },
    };
    const countryOver = overRates[countryCode] || overRates["DE"];
    const rate = countryOver[sizeTier];
    if (rate) {
      if (sizeTier === "特殊大件") {
        if (countryCode === "UK") {
          if (weightKg <= 30) fbaFee = 16.22;
          else if (weightKg <= 40) fbaFee = 17.24;
          else if (weightKg <= 50) fbaFee = 34.38;
          else if (weightKg <= 60) fbaFee = 42.04;
          else fbaFee = 42.04 + Math.ceil(weightKg - 60) * 0.35;
        } else {
          if (weightKg <= 30) fbaFee = 21.30;
          else if (weightKg <= 40) fbaFee = 24.19;
          else if (weightKg <= 50) fbaFee = 47.98;
          else if (weightKg <= 60) fbaFee = 51.99;
          else fbaFee = 51.99 + Math.ceil(weightKg - 60) * 0.36;
        }
      } else {
        fbaFee = rate.base + Math.max(0, Math.ceil(shippingWeightKg - rate.threshold)) * rate.inc;
      }
    }
  }

  // Peak Calculation
  const isLowPrice = (countryCode === "UK" && price < 10) || (countryCode !== "UK" && price < 11);
  // Updated peak logic
  if ((countryCode === "UK" || countryCode === "DE") && !isLowPrice) {
    if (isParcel) {
      const weightForPeak = Math.max(weightKg, volumetricWeightKg);
      const isSmallParcel = sizeTier.startsWith("小号包裹");
      if (countryCode === "UK") {
        if (isSmallParcel) {
          if (weightForPeak <= 0.15) peakFbaFee = 3.00;
          else if (weightForPeak <= 0.40) peakFbaFee = 3.09;
          else if (weightForPeak <= 0.90) peakFbaFee = 3.13;
          else if (weightForPeak <= 1.40) peakFbaFee = 3.14;
          else if (weightForPeak <= 1.90) peakFbaFee = 3.34;
          else peakFbaFee = 5.25;
        } else {
          if (weightForPeak <= 0.15) peakFbaFee = 3.03;
          else if (weightForPeak <= 0.40) peakFbaFee = 3.10;
          else if (weightForPeak <= 0.90) peakFbaFee = 3.15;
          else if (weightForPeak <= 1.40) peakFbaFee = 3.36;
          else if (weightForPeak <= 1.90) peakFbaFee = 3.58;
          else if (weightForPeak <= 2.90) peakFbaFee = 4.87;
          else if (weightForPeak <= 3.90) peakFbaFee = 5.32;
          else if (weightForPeak <= 5.90) peakFbaFee = 5.34;
          else if (weightForPeak <= 8.90) peakFbaFee = 5.74;
          else peakFbaFee = 5.95;
        }
      } else { // DE
        if (isSmallParcel) {
          if (weightForPeak <= 0.15) peakFbaFee = 3.53;
          else if (weightForPeak <= 0.40) peakFbaFee = 3.56;
          else if (weightForPeak <= 0.90) peakFbaFee = 3.84;
          else if (weightForPeak <= 1.40) peakFbaFee = 4.49;
          else if (weightForPeak <= 1.90) peakFbaFee = 4.70;
          else peakFbaFee = 5.83;
        } else {
          if (weightForPeak <= 0.15) peakFbaFee = 3.55;
          else if (weightForPeak <= 0.40) peakFbaFee = 3.95;
          else if (weightForPeak <= 0.90) peakFbaFee = 4.08;
          else if (weightForPeak <= 1.40) peakFbaFee = 4.75;
          else if (weightForPeak <= 1.90) peakFbaFee = 5.20;
          else if (weightForPeak <= 2.90) peakFbaFee = 5.44;
          else if (weightForPeak <= 3.90) peakFbaFee = 5.94;
          else if (weightForPeak <= 5.90) peakFbaFee = 6.23;
          else if (weightForPeak <= 8.90) peakFbaFee = 6.71;
          else peakFbaFee = 6.96;
        }
      }
    } else if (isEnvelope) {
      const peakEnvRates: Record<string, Record<string, number>> = {
        "UK": {
          "极轻信封": weightG <= 20 ? 1.83 : weightG <= 40 ? 1.87 : weightG <= 60 ? 1.89 : weightG <= 80 ? 2.07 : 2.08,
          "标准信封": weightG <= 210 ? 2.10 : 2.16,
          "大号信封": 2.77,
          "特大号信封": 3.00,
        },
        "DE": {
          "极轻信封": weightG <= 20 ? 2.33 : weightG <= 40 ? 2.37 : weightG <= 60 ? 2.39 : weightG <= 80 ? 2.52 : 2.54,
          "标准信封": weightG <= 210 ? 2.57 : 2.68,
          "大号信封": 3.04,
          "特大号信封": 3.42,
        },
      };
      peakFbaFee = peakEnvRates[countryCode][sizeTier] || fbaFee;
    } else {
      peakFbaFee = fbaFee;
    }
  } else {
    peakFbaFee = fbaFee;
  }

  return {
    id: Math.random().toString(36).substr(2, 9),
    input: dims,
    internal: {
      lengthIn: lengthCm * CM_TO_IN,
      widthIn: widthCm * CM_TO_IN,
      heightIn: heightCm * CM_TO_IN,
      weightLb: weightKg * KG_TO_LB,
      price
    },
    sizeTier,
    girth: 2 * (median + shortest),
    lengthPlusGirth,
    dimensionalWeight: volumetricWeightKg * KG_TO_LB,
    shippingWeight: shippingWeightKg * KG_TO_LB,
    fbaFee: Number(fbaFee.toFixed(2)),
    peakFbaFee: Number(peakFbaFee.toFixed(2)),
  };
}

export function calculateFbaFee(dims: ProductDimensions, countryCode: string = "US"): CalculationResult {
  if (countryCode === "AU") {
    return calculateAUFbaFee(dims);
  }
  if (countryCode === "CA") {
    return calculateCAFbaFee(dims);
  }

  const euCountries = ["UK", "DE", "FR", "IT", "ES", "NL", "PL", "BE", "SE"];
  if (euCountries.includes(countryCode)) {
    return calculateEUFbaFee(dims, countryCode);
  }
  
  const { length, width, height, weight, price, lengthUnit, weightUnit } = dims;
  
  // Convert to Inches and Lbs
  const lengthIn = convertToInches(length, lengthUnit);
  const widthIn = convertToInches(width, lengthUnit);
  const heightIn = convertToInches(height, lengthUnit);
  const weightLb = convertToPounds(weight, weightUnit);

  const internal: InternalDimensions = {
    lengthIn,
    widthIn,
    heightIn,
    weightLb,
    price
  };

  const sorted = [lengthIn, widthIn, heightIn].sort((a, b) => b - a);
  const longest = sorted[0];
  const median = sorted[1];
  const shortest = sorted[2];

  const weightOz = weightLb * 16;
  const girth = 2 * (median + shortest);
  const lengthPlusGirth = longest + girth;

  // Dimensional Weight = (L * W * H in inches) / 139
  const dimensionalWeight = (lengthIn * widthIn * heightIn) / 139;

  // Shipping Weight: Greater of actual or dimensional weight
  const shippingWeightForTier = Math.max(weightLb, dimensionalWeight);

  let sizeTier: SizeTier = "Large Standard";

  // Determine Size Tier (Using Shipping Weight and Inch standards)
  const weightOzForTier = shippingWeightForTier * 16;

  if (weightLb * 16 <= 16 && longest <= 15 && median <= 12 && shortest <= 0.75) {
    // Small Standard uses actual weight for tier determination
    sizeTier = "Small Standard";
  } else if (shippingWeightForTier <= 20 && longest <= 18 && median <= 14 && shortest <= 8) {
    sizeTier = "Large Standard";
  } else if (shippingWeightForTier <= 50 && longest <= 59 && median <= 33 && shortest <= 33 && lengthPlusGirth <= 130) {
    // Oversize: longest <= 59, median <= 33, shortest <= 33, length+girth <= 130, weight <= 50
    // Small Oversize
    if (longest <= 37 && median <= 28 && shortest <= 20) {
      sizeTier = "Small Oversize";
    } else {
      sizeTier = "Large Oversize";
    }
  } else {
    // Extra Large
    if (longest > 96 || lengthPlusGirth > 130) {
      sizeTier = "Special Oversize"; // Will map to Extra Large (150lb+) logic
    } else if (shippingWeightForTier <= 50) {
      sizeTier = "Extra Large (0-50lb)";
    } else if (shippingWeightForTier <= 70) {
      sizeTier = "Extra Large (50-70lb)";
    } else if (shippingWeightForTier <= 150) {
      sizeTier = "Extra Large (70-150lb)";
    } else {
      sizeTier = "Extra Large (150lb+)";
    }
  }

  // Final Shipping Weight for fee calculation
  let shippingWeight = shippingWeightForTier;
  if (sizeTier === "Small Standard" || sizeTier === "Extra Large (150lb+)" || sizeTier === "Special Oversize") {
    // Small Standard and Extra Large 150lb+ use actual weight
    shippingWeight = weightLb; 
  }

  let fbaFee = 0;
  let peakFbaFee = 0;

  // Non-Peak Fee Logic based on 2026 Table
  if (sizeTier === "Small Standard") {
    const oz = shippingWeight * 16;
    if (price < 10) {
      if (oz <= 2) fbaFee = 2.43;
      else if (oz <= 4) fbaFee = 2.49;
      else if (oz <= 6) fbaFee = 2.56;
      else if (oz <= 8) fbaFee = 2.66;
      else if (oz <= 10) fbaFee = 2.77;
      else if (oz <= 12) fbaFee = 2.82;
      else if (oz <= 14) fbaFee = 2.92;
      else fbaFee = 2.95;
    } else if (price <= 50) {
      if (oz <= 2) fbaFee = 3.32;
      else if (oz <= 4) fbaFee = 3.42;
      else if (oz <= 6) fbaFee = 3.45;
      else if (oz <= 8) fbaFee = 3.54;
      else if (oz <= 10) fbaFee = 3.68;
      else if (oz <= 12) fbaFee = 3.78;
      else if (oz <= 14) fbaFee = 3.91;
      else fbaFee = 3.96;
    } else {
      if (oz <= 2) fbaFee = 3.58;
      else if (oz <= 4) fbaFee = 3.68;
      else if (oz <= 6) fbaFee = 3.71;
      else if (oz <= 8) fbaFee = 3.80;
      else if (oz <= 10) fbaFee = 3.94;
      else if (oz <= 12) fbaFee = 4.04;
      else if (oz <= 14) fbaFee = 4.17;
      else fbaFee = 4.22;
    }
  } else if (sizeTier === "Large Standard") {
    const lb = shippingWeight;
    const oz = lb * 16;
    
    if (lb <= 3) {
      if (price < 10) {
        if (oz <= 4) fbaFee = 2.91;
        else if (oz <= 8) fbaFee = 3.13;
        else if (oz <= 12) fbaFee = 3.38;
        else if (oz <= 16) fbaFee = 3.78;
        else if (lb <= 1.25) fbaFee = 4.22;
        else if (lb <= 1.5) fbaFee = 4.60;
        else if (lb <= 1.75) fbaFee = 4.75;
        else if (lb <= 2) fbaFee = 5.00;
        else if (lb <= 2.25) fbaFee = 5.10;
        else if (lb <= 2.5) fbaFee = 5.28;
        else if (lb <= 2.75) fbaFee = 5.44;
        else fbaFee = 5.85;
      } else if (price <= 50) {
        if (oz <= 4) fbaFee = 3.73;
        else if (oz <= 8) fbaFee = 3.95;
        else if (oz <= 12) fbaFee = 4.20;
        else if (oz <= 16) fbaFee = 4.60;
        else if (lb <= 1.25) fbaFee = 5.04;
        else if (lb <= 1.5) fbaFee = 5.42;
        else if (lb <= 1.75) fbaFee = 5.57;
        else if (lb <= 2) fbaFee = 5.82;
        else if (lb <= 2.25) fbaFee = 5.92;
        else if (lb <= 2.5) fbaFee = 6.10;
        else if (lb <= 2.75) fbaFee = 6.26;
        else fbaFee = 6.67;
      } else {
        if (oz <= 4) fbaFee = 3.99;
        else if (oz <= 8) fbaFee = 4.21;
        else if (oz <= 12) fbaFee = 4.46;
        else if (oz <= 16) fbaFee = 4.86;
        else if (lb <= 1.25) fbaFee = 5.30;
        else if (lb <= 1.5) fbaFee = 5.68;
        else if (lb <= 1.75) fbaFee = 5.83;
        else if (lb <= 2) fbaFee = 6.08;
        else if (lb <= 2.25) fbaFee = 6.18;
        else if (lb <= 2.5) fbaFee = 6.36;
        else if (lb <= 2.75) fbaFee = 6.52;
        else fbaFee = 6.93;
      }
    } else {
      const extraUnits = Math.ceil((lb - 3) * 4);
      if (price < 10) fbaFee = 6.15 + extraUnits * 0.08;
      else if (price <= 50) fbaFee = 6.97 + extraUnits * 0.08;
      else fbaFee = 7.23 + extraUnits * 0.08;
    }
  } else if (sizeTier === "Small Oversize") {
    const base = price < 10 ? 6.78 : 7.55;
    fbaFee = base + Math.max(0, Math.ceil(shippingWeight - 1)) * 0.38;
  } else if (sizeTier === "Large Oversize") {
    const base = price < 10 ? 8.58 : 9.35;
    fbaFee = base + Math.max(0, Math.ceil(shippingWeight - 1)) * 0.38;
  } else if (sizeTier === "Extra Large (0-50lb)") {
    const base = price < 10 ? 25.56 : 26.33;
    fbaFee = base + Math.max(0, Math.ceil(shippingWeight - 1)) * 0.38;
  } else if (sizeTier === "Extra Large (50-70lb)") {
    const base = price < 10 ? 36.55 : 37.32;
    fbaFee = base + Math.max(0, Math.ceil(shippingWeight - 51)) * 0.75;
  } else if (sizeTier === "Extra Large (70-150lb)") {
    const base = price < 10 ? 50.55 : 51.32;
    fbaFee = base + Math.max(0, Math.ceil(shippingWeight - 71)) * 0.75;
  } else if (sizeTier === "Extra Large (150lb+)" || sizeTier === "Special Oversize") {
    const base = price < 10 ? 194.18 : 194.95;
    fbaFee = base + Math.max(0, Math.ceil(shippingWeight - 151)) * 0.19;
  }

  // Peak Fee Logic based on 2025 Peak Table
  if (sizeTier === "Small Standard") {
    const oz = shippingWeight * 16;
    if (price < 10) {
      if (oz <= 2) peakFbaFee = 2.48;
      else if (oz <= 4) peakFbaFee = 2.57;
      else if (oz <= 6) peakFbaFee = 2.67;
      else if (oz <= 8) peakFbaFee = 2.76;
      else if (oz <= 10) peakFbaFee = 2.87;
      else if (oz <= 12) peakFbaFee = 2.97;
      else if (oz <= 14) peakFbaFee = 3.05;
      else peakFbaFee = 3.10;
    } else if (price <= 50) {
      if (oz <= 2) peakFbaFee = 3.25;
      else if (oz <= 4) peakFbaFee = 3.34;
      else if (oz <= 6) peakFbaFee = 3.44;
      else if (oz <= 8) peakFbaFee = 3.53;
      else if (oz <= 10) peakFbaFee = 3.64;
      else if (oz <= 12) peakFbaFee = 3.74;
      else if (oz <= 14) peakFbaFee = 3.82;
      else peakFbaFee = 3.87;
    } else {
      if (oz <= 2) peakFbaFee = 3.25;
      else if (oz <= 4) peakFbaFee = 3.34;
      else if (oz <= 6) peakFbaFee = 3.44;
      else if (oz <= 8) peakFbaFee = 3.53;
      else if (oz <= 10) peakFbaFee = 3.64;
      else if (oz <= 12) peakFbaFee = 3.74;
      else if (oz <= 14) peakFbaFee = 3.82;
      else peakFbaFee = 3.87;
    }
  } else if (sizeTier === "Large Standard") {
    const lb = shippingWeight;
    const oz = lb * 16;
    if (lb <= 3) {
      if (price < 10) {
        if (oz <= 4) peakFbaFee = 3.15;
        else if (oz <= 8) peakFbaFee = 3.39;
        else if (oz <= 12) peakFbaFee = 3.66;
        else if (oz <= 16) peakFbaFee = 4.07;
        else if (lb <= 1.25) peakFbaFee = 4.52;
        else if (lb <= 1.5) peakFbaFee = 4.91;
        else if (lb <= 1.75) peakFbaFee = 5.07;
        else if (lb <= 2) peakFbaFee = 5.33;
        else if (lb <= 2.25) peakFbaFee = 5.47;
        else if (lb <= 2.5) peakFbaFee = 5.67;
        else if (lb <= 2.75) peakFbaFee = 5.84;
        else peakFbaFee = 6.26;
      } else if (price <= 50) {
        if (oz <= 4) peakFbaFee = 3.92;
        else if (oz <= 8) peakFbaFee = 4.16;
        else if (oz <= 12) peakFbaFee = 4.43;
        else if (oz <= 16) peakFbaFee = 4.84;
        else if (lb <= 1.25) peakFbaFee = 5.29;
        else if (lb <= 1.5) peakFbaFee = 5.68;
        else if (lb <= 1.75) peakFbaFee = 5.84;
        else if (lb <= 2) peakFbaFee = 6.10;
        else if (lb <= 2.25) peakFbaFee = 6.24;
        else if (lb <= 2.5) peakFbaFee = 6.44;
        else if (lb <= 2.75) peakFbaFee = 6.61;
        else peakFbaFee = 7.03;
      } else {
        if (oz <= 4) peakFbaFee = 3.92;
        else if (oz <= 8) peakFbaFee = 4.16;
        else if (oz <= 12) peakFbaFee = 4.43;
        else if (oz <= 16) peakFbaFee = 4.84;
        else if (lb <= 1.25) peakFbaFee = 5.29;
        else if (lb <= 1.5) peakFbaFee = 5.68;
        else if (lb <= 1.75) peakFbaFee = 5.84;
        else if (lb <= 2) peakFbaFee = 6.10;
        else if (lb <= 2.25) peakFbaFee = 6.24;
        else if (lb <= 2.5) peakFbaFee = 6.44;
        else if (lb <= 2.75) peakFbaFee = 6.61;
        else peakFbaFee = 7.03;
      }
    } else {
      const extraUnits = Math.ceil((lb - 3) * 4);
      if (price < 10) peakFbaFee = 6.69 + extraUnits * 0.08;
      else if (price <= 50) peakFbaFee = 7.46 + extraUnits * 0.08;
      else peakFbaFee = 7.46 + extraUnits * 0.08;
    }
  } else if (sizeTier === "Small Oversize") {
    const base = price < 10 ? 9.88 : 10.65;
    peakFbaFee = base + Math.max(0, Math.ceil(shippingWeight - 1)) * 0.38;
  } else if (sizeTier === "Large Oversize") {
    const base = price < 10 ? 9.88 : 10.65;
    peakFbaFee = base + Math.max(0, Math.ceil(shippingWeight - 1)) * 0.38;
  } else if (sizeTier === "Extra Large (0-50lb)") {
    const base = price < 10 ? 28.29 : 29.06;
    peakFbaFee = base + Math.max(0, Math.ceil(shippingWeight - 1)) * 0.38;
  } else if (sizeTier === "Extra Large (50-70lb)") {
    const base = price < 10 ? 42.16 : 42.93;
    peakFbaFee = base + Math.max(0, Math.ceil(shippingWeight - 51)) * 0.75;
  } else if (sizeTier === "Extra Large (70-150lb)") {
    const base = price < 10 ? 58.46 : 59.23;
    peakFbaFee = base + Math.max(0, Math.ceil(shippingWeight - 71)) * 0.75;
  } else if (sizeTier === "Extra Large (150lb+)" || sizeTier === "Special Oversize") {
    const base = price < 10 ? 202.69 : 203.46;
    peakFbaFee = base + Math.max(0, Math.ceil(shippingWeight - 151)) * 0.19;
  }

  return {
    id: Math.random().toString(36).substr(2, 9),
    input: dims,
    internal,
    sizeTier,
    girth,
    lengthPlusGirth,
    dimensionalWeight,
    shippingWeight,
    fbaFee: Number(fbaFee.toFixed(2)),
    peakFbaFee: Number(peakFbaFee.toFixed(2)),
  };
}

export function calculateMultiCountry(dims: ProductDimensions): CalculationResult[] {
  const usRate = COUNTRIES.find(c => c.code === "US")?.exchangeRate || 7.23;
  
  return COUNTRIES.map((country) => {
    // Use the specific country logic if available, otherwise fallback to US logic
    const res = calculateFbaFee(dims, country.code);
    
    // If it's not US, and we used US logic as fallback (which we currently do for everything except AU),
    // we might need to convert currency. 
    // But wait, calculateAUFbaFee already returns fees in AUD.
    // calculateFbaFee("US") returns fees in USD.
    
    let localFbaFee = res.fbaFee;
    let localPeakFbaFee = res.peakFbaFee;

    // If we used US logic for a non-US country, convert the USD fee to local currency
    const euCountries = ["UK", "DE", "FR", "IT", "ES", "NL", "PL", "BE", "SE"];
    if (country.code !== "US" && country.code !== "AU" && country.code !== "CA" && !euCountries.includes(country.code)) {
      localFbaFee = (res.fbaFee * usRate) / country.exchangeRate;
      localPeakFbaFee = (res.peakFbaFee * usRate) / country.exchangeRate;
    }

    return {
      ...res,
      id: `${res.id}-${country.code}`,
      country: country.name,
      countryCode: country.code,
      currency: country.currency,
      symbol: country.symbol,
      exchangeRate: country.exchangeRate,
      fbaFee: Number(localFbaFee.toFixed(2)),
      peakFbaFee: Number(localPeakFbaFee.toFixed(2)),
    };
  });
}

export function parseBulkInput(input: string, lengthUnit: LengthUnit, weightUnit: WeightUnit): ProductDimensions[] {
  const lines = input.split("\n").filter(l => l.trim() !== "");
  return lines.map(line => {
    const parts = line.replace(/\t/g, " ").split(/\s+/).filter(p => p.trim() !== "");
    const numbers = parts.map(p => parseFloat(p)).filter(n => !isNaN(n));
    
    return {
      length: numbers[0] || 0,
      width: numbers[1] || 0,
      height: numbers[2] || 0,
      weight: numbers[3] || 0,
      price: numbers[4] || 0,
      lengthUnit,
      weightUnit
    };
  });
}
