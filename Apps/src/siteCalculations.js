export function calculateMoistureCorrection({
  fineSSDMass,
  coarseSSDMass,
  designWater,
  batchVolume,
  fineMoisture,
  fineAbsorption,
  coarseMoisture,
  coarseAbsorption,
}) {
  const values = [
    fineSSDMass, coarseSSDMass, designWater, batchVolume,
    fineMoisture, fineAbsorption, coarseMoisture, coarseAbsorption,
  ];
  if (!values.every(Number.isFinite)) throw new TypeError("All moisture-correction inputs must be finite numbers.");
  if (fineSSDMass < 0 || coarseSSDMass < 0 || designWater < 0) throw new RangeError("Design masses cannot be negative.");
  if (batchVolume <= 0 || batchVolume > 1000) throw new RangeError("Batch volume must be greater than 0 and no more than 1000 m³.");
  if ([fineMoisture, fineAbsorption, coarseMoisture, coarseAbsorption].some((value) => value < 0 || value > 30)) {
    throw new RangeError("Moisture and absorption inputs must be between 0 and 30 percent.");
  }

  const fm = fineMoisture / 100;
  const fa = fineAbsorption / 100;
  const cm = coarseMoisture / 100;
  const ca = coarseAbsorption / 100;
  const fineOD = fineSSDMass / (1 + fa);
  const coarseOD = coarseSSDMass / (1 + ca);
  const fineFreeWater = fineOD * (fm - fa);
  const coarseFreeWater = coarseOD * (cm - ca);
  const waterToAdd = designWater - fineFreeWater - coarseFreeWater;

  if (waterToAdd < 0) {
    throw new RangeError("Aggregate free water exceeds the design mixing water. Drain or condition the stockpiles and reassess the batch.");
  }

  return {
    fineWetMass: fineOD * (1 + fm) * batchVolume,
    coarseWetMass: coarseOD * (1 + cm) * batchVolume,
    fineOvenDryMass: fineOD * batchVolume,
    coarseOvenDryMass: coarseOD * batchVolume,
    fineFreeWater: fineFreeWater * batchVolume,
    coarseFreeWater: coarseFreeWater * batchVolume,
    totalFreeWater: (fineFreeWater + coarseFreeWater) * batchVolume,
    designWater: designWater * batchVolume,
    waterToAdd: waterToAdd * batchVolume,
    batchVolume,
  };
}
