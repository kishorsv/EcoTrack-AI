import test from 'node:test';
import assert from 'node:assert/strict';
import {
  calculateHoursUntilFull,
  calculateCarbonAvoided,
  calculateCleanlinessScore,
} from './ecoLogic';

test('calculateHoursUntilFull returns Critical and < 1 hour when fill is 96%', () => {
  const result = calculateHoursUntilFull({ fillLevel: 96, capacityLiters: 180, fillRatePerHour: 5 });
  assert.equal(result.riskLevel, 'Critical');
  assert.ok(result.hoursUntilFull <= 0.2);
});

test('calculateHoursUntilFull returns High when fill is 84%', () => {
  const result = calculateHoursUntilFull({ fillLevel: 84, capacityLiters: 240, fillRatePerHour: 4.2 });
  assert.equal(result.riskLevel, 'High');
  assert.equal(result.hoursUntilFull, 2.6);
});

test('calculateHoursUntilFull returns Low when fill is 30%', () => {
  const result = calculateHoursUntilFull({ fillLevel: 30, capacityLiters: 240, fillRatePerHour: 5 });
  assert.equal(result.riskLevel, 'Low');
  assert.equal(result.hoursUntilFull, 13);
});

test('calculateCarbonAvoided correctly calculates carbon offsets by category', () => {
  assert.equal(calculateCarbonAvoided('Plastic', 10), 15);
  assert.equal(calculateCarbonAvoided('Metal', 5), 11.5);
  assert.equal(calculateCarbonAvoided('Organic', 20), 16);
  assert.equal(calculateCarbonAvoided('Unknown', 10), 5);
  assert.equal(calculateCarbonAvoided('Plastic', 0), 0);
});

test('calculateCleanlinessScore returns realistic municipal indices', () => {
  // Empty or clean bins
  const cleanBins = [{ fillLevel: 20 }, { fillLevel: 25 }, { fillLevel: 30 }];
  const cleanScore = calculateCleanlinessScore(cleanBins);
  assert.ok(cleanScore >= 8.5 && cleanScore <= 9.5);

  // Critical bins near overflow
  const dirtyBins = [
    { fillLevel: 95 },
    { fillLevel: 90 },
    { fillLevel: 88 },
    { fillLevel: 92 },
  ];
  const dirtyScore = calculateCleanlinessScore(dirtyBins);
  assert.ok(dirtyScore < 6.0);
});
