/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export type LengthUnit = "cm" | "in";
export type WeightUnit = "kg" | "g" | "lb" | "oz";

export type AppMode = "multi-product" | "multi-country";

export interface CountryConfig {
  code: string;
  name: string;
  currency: string;
  symbol: string;
  exchangeRate: number; // to CNY
}

export const COUNTRIES: CountryConfig[] = [
  { code: "US", name: "美国", currency: "USD", symbol: "$", exchangeRate: 7.23 },
  { code: "UK", name: "英国", currency: "GBP", symbol: "£", exchangeRate: 9.15 },
  { code: "DE", name: "德国", currency: "EUR", symbol: "€", exchangeRate: 7.85 },
  { code: "FR", name: "法国", currency: "EUR", symbol: "€", exchangeRate: 7.85 },
  { code: "JP", name: "日本", currency: "JPY", symbol: "¥", exchangeRate: 0.048 },
  { code: "CA", name: "加拿大", currency: "CAD", symbol: "C$", exchangeRate: 5.35 },
  { code: "AU", name: "澳大利亚", currency: "AUD", symbol: "A$", exchangeRate: 4.75 },
  { code: "IT", name: "意大利", currency: "EUR", symbol: "€", exchangeRate: 7.85 },
  { code: "ES", name: "西班牙", currency: "EUR", symbol: "€", exchangeRate: 7.85 },
  { code: "NL", name: "荷兰", currency: "EUR", symbol: "€", exchangeRate: 7.85 },
  { code: "PL", name: "波兰", currency: "PLN", symbol: "zł", exchangeRate: 1.82 },
  { code: "BE", name: "比利时", currency: "EUR", symbol: "€", exchangeRate: 7.85 },
  { code: "SE", name: "瑞典", currency: "SEK", symbol: "kr", exchangeRate: 0.69 },
];

export interface ProductDimensions {
  length: number;
  width: number;
  height: number;
  weight: number;
  price: number;
  lengthUnit: LengthUnit;
  weightUnit: WeightUnit;
  isSpecialProduct?: boolean;
}

export interface InternalDimensions {
  lengthIn: number;
  widthIn: number;
  heightIn: number;
  weightLb: number;
  price: number;
  isSpecialProduct?: boolean;
}

export type SizeTier = string;

export interface CalculationResult {
  id: string;
  input: ProductDimensions;
  internal: InternalDimensions;
  sizeTier: string; // various country tiers
  girth: number;
  lengthPlusGirth: number;
  dimensionalWeight: number;
  shippingWeight: number;
  fbaFee: number;
  peakFbaFee: number;
  country?: string;
  countryCode?: string;
  currency?: string;
  symbol?: string;
  exchangeRate?: number;
  error?: string;
}
