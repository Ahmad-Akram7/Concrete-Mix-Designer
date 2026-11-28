import test from "node:test";
import assert from "node:assert/strict";
import { calculateMoistureCorrection } from "./siteCalculations.js";

test("converts SSD aggregate masses to wet batch masses and corrects water", () => {
  const result = calculateMoistureCorrection({
    fineSSDMass: 767,
    coarseSSDMass: 1024,
    designWater: 205,
    batchVolume: 1,
    fineMoisture: 4,
    fineAbsorption: 1,
    coarseMoisture: 1,
    coarseAbsorption: 0.5,
  });

  assert.ok(result.fineWetMass > 767);
  assert.ok(result.coarseWetMass > 1024);
  assert.ok(result.waterToAdd > 0);
  assert.ok(Math.abs(result.waterToAdd + result.totalFreeWater - result.designWater) < 1e-9);
});

test("scales all corrected quantities by batch volume", () => {
  const input = {
    fineSSDMass: 767,
    coarseSSDMass: 1024,
    designWater: 205,
    batchVolume: 3,
    fineMoisture: 4,
    fineAbsorption: 1,
    coarseMoisture: 1,
    coarseAbsorption: 0.5,
  };
  const one = calculateMoistureCorrection({ ...input, batchVolume: 1 });
  const three = calculateMoistureCorrection(input);
  assert.ok(Math.abs(three.fineWetMass - one.fineWetMass * 3) < 1e-9);
  assert.ok(Math.abs(three.waterToAdd - one.waterToAdd * 3) < 1e-9);
});

test("rejects invalid or physically impossible inputs", () => {
  assert.throws(() => calculateMoistureCorrection({
    fineSSDMass: 767, coarseSSDMass: 1024, designWater: 205,
    batchVolume: 0, fineMoisture: 4, fineAbsorption: 1,
    coarseMoisture: 1, coarseAbsorption: 0.5,
  }), RangeError);

  assert.throws(() => calculateMoistureCorrection({
    fineSSDMass: 767, coarseSSDMass: 1024, designWater: 1,
    batchVolume: 1, fineMoisture: 30, fineAbsorption: 0,
    coarseMoisture: 30, coarseAbsorption: 0,
  }), RangeError);
});
