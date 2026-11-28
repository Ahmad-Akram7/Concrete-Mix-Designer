import test from "node:test";
import assert from "node:assert/strict";
import { computeMix } from "./mixCalculations.js";

const standard = {
  targetStrength: 30, slump: 75, maxAggSize: 20, fmSand: 2.6,
  sgCement: 3.15, sgFineAgg: 2.65, sgCoarseAgg: 2.7,
  unitWeightCA: 1600, airPercent: 1.5,
};

test("calculates a positive 1 m³ absolute-volume mix", () => {
  const result = computeMix(standard);
  assert.ok(result.waterContent > 0);
  assert.ok(result.cementContent > 0);
  assert.ok(result.fineAggMass > 0);
  const volume = result.volWater + result.volCement + result.volCA + result.volFA + result.volAir;
  assert.ok(Math.abs(volume - 1000) < 1);
});

test("rejects blank and non-finite design inputs", () => {
  assert.throws(() => computeMix({ ...standard, fmSand: "" }), TypeError);
  assert.throws(() => computeMix({ ...standard, targetStrength: NaN }), TypeError);
});

test("rejects unsupported lookup ranges instead of clamping them", () => {
  assert.throws(() => computeMix({ ...standard, slump: 60 }), /slump categories/);
  assert.throws(() => computeMix({ ...standard, targetStrength: 50 }), /25–45 MPa/);
  assert.throws(() => computeMix({ ...standard, fmSand: 3.0 }), /2.4–2.8/);
});

test("rejects physically impossible absolute-volume balances", () => {
  assert.throws(() => computeMix({ ...standard, sgCoarseAgg: 0.1 }), /no feasible positive fine-aggregate volume/);
});
