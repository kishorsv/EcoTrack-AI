/**
 * Pure environmental and IoT calculation utilities for EcoTrack AI
 */

export interface BinTelemetryData {
  fillLevel: number;
  capacityLiters: number;
  fillRatePerHour?: number;
}

export interface PredictionResult {
  hoursUntilFull: number;
  riskLevel: 'Critical' | 'High' | 'Moderate' | 'Low';
  urgencyLabel: string;
}

/**
 * Calculates estimated hours until a smart bin reaches critical overflow (95% capacity)
 */
export function calculateHoursUntilFull(data: BinTelemetryData): PredictionResult {
  const { fillLevel, fillRatePerHour = 4.2 } = data;
  const clampedFill = Math.max(0, Math.min(100, fillLevel));
  const remainingPercent = Math.max(0, 95 - clampedFill);

  if (clampedFill >= 95) {
    return {
      hoursUntilFull: 0.1,
      riskLevel: 'Critical',
      urgencyLabel: 'Overflow Imminent (< 10 mins)',
    };
  }

  const hours = Number((remainingPercent / Math.max(0.5, fillRatePerHour)).toFixed(1));
  const riskLevel =
    clampedFill >= 85 ? 'Critical' : clampedFill >= 70 ? 'High' : clampedFill >= 50 ? 'Moderate' : 'Low';

  const urgencyLabel =
    riskLevel === 'Critical'
      ? `Within ${hours} hours`
      : riskLevel === 'High'
      ? `In ~${hours} hours`
      : `Within next ${hours} hours`;

  return { hoursUntilFull: hours, riskLevel, urgencyLabel };
}

/**
 * Estimates carbon offset (kg CO2e) avoided by diverting waste from landfill
 */
export function calculateCarbonAvoided(category: string, weightKg: number): number {
  if (weightKg <= 0) return 0;

  // Emission factors (kg CO2e avoided per kg recycled/diverted)
  const factors: Record<string, number> = {
    Plastic: 1.5,
    'Organic / Compost': 0.8,
    Organic: 0.8,
    'Paper & Cardboard': 1.1,
    Paper: 1.1,
    Metal: 2.3,
    Glass: 0.4,
    'E-Waste': 3.2,
    Hazardous: 4.5,
    General: 0.2,
  };

  const factor = factors[category] ?? 0.5;
  return Number((weightKg * factor).toFixed(2));
}

/**
 * Calculates municipal cleanliness score index from 0 to 10
 */
export function calculateCleanlinessScore(bins: { fillLevel: number }[]): number {
  if (!bins || bins.length === 0) return 10.0;

  const totalFill = bins.reduce((acc, b) => acc + b.fillLevel, 0);
  const avgFill = totalFill / bins.length;
  const criticalCount = bins.filter((b) => b.fillLevel >= 85).length;

  // Score decreases with higher average fill and high critical overflow count
  const baseScore = 10 - (avgFill / 100) * 4;
  const penalty = Math.min(3, criticalCount * 0.4);
  const score = Math.max(1, Math.min(10, baseScore - penalty));

  return Number(score.toFixed(1));
}
