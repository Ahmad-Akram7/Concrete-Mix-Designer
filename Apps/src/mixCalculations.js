const WATER_TABLE = {
  rows: [37.5, 87.5],
  cols: [10, 20, 40],
  data: [[215, 190, 175], [225, 205, 185]],
};
const WC_TABLE = { strengths: [25, 35, 45], ratios: [0.65, 0.52, 0.42] };
const CA_TABLE = {
  rows: [10, 20, 40],
  cols: [2.4, 2.6, 2.8],
  data: [[0.5, 0.48, 0.46], [0.66, 0.64, 0.62], [0.75, 0.73, 0.71]],
};

const lerp = (x, x0, x1, y0, y1) =>
  x1 === x0 ? y0 : y0 + ((x - x0) / (x1 - x0)) * (y1 - y0);

function interp1D(xs, ys, x) {
  if (x <= xs[0]) return ys[0];
  if (x >= xs[xs.length - 1]) return ys[ys.length - 1];
  for (let i = 0; i < xs.length - 1; i++) {
    if (x >= xs[i] && x <= xs[i + 1]) return lerp(x, xs[i], xs[i + 1], ys[i], ys[i + 1]);
  }
  return ys[ys.length - 1];
}

function interp2D(rows, cols, data, row, col) {
  const r = Math.min(Math.max(row, rows[0]), rows[rows.length - 1]);
  const c = Math.min(Math.max(col, cols[0]), cols[cols.length - 1]);
  let ri = rows.length - 2;
  let ci = cols.length - 2;
  for (let i = 0; i < rows.length - 1; i++) if (r <= rows[i + 1]) { ri = i; break; }
  for (let i = 0; i < cols.length - 1; i++) if (c <= cols[i + 1]) { ci = i; break; }
  const fr = (r - rows[ri]) / (rows[ri + 1] - rows[ri]);
  const fc = (c - cols[ci]) / (cols[ci + 1] - cols[ci]);
  return data[ri][ci] * (1 - fr) * (1 - fc) +
    data[ri][ci + 1] * (1 - fr) * fc +
    data[ri + 1][ci] * fr * (1 - fc) +
    data[ri + 1][ci + 1] * fr * fc;
}

export function computeMix(p) {
  const numeric = [
    p.targetStrength, p.slump, p.maxAggSize, p.fmSand,
    p.sgCement, p.sgFineAgg, p.sgCoarseAgg, p.unitWeightCA, p.airPercent,
  ];
  if (!numeric.every(Number.isFinite)) throw new TypeError("Complete every design input with a valid number.");
  if (!((p.slump >= 25 && p.slump <= 50) || (p.slump >= 75 && p.slump <= 100))) {
    throw new RangeError("Available slump categories are 25–50 mm and 75–100 mm.");
  }
  if (p.targetStrength < 25 || p.targetStrength > 45) throw new RangeError("Strength lookup is limited to 25–45 MPa.");
  if (![10, 20, 40].includes(p.maxAggSize)) throw new RangeError("Aggregate size must be 10, 20, or 40 mm.");
  if (p.fmSand < 2.4 || p.fmSand > 2.8) throw new RangeError("Fineness modulus lookup is limited to 2.4–2.8.");
  if (![p.sgCement, p.sgFineAgg, p.sgCoarseAgg, p.unitWeightCA].every((value) => value > 0)) {
    throw new RangeError("Material properties must be positive.");
  }
  if (p.airPercent < 0 || p.airPercent >= 100) throw new RangeError("Air content must be between 0 and 100 percent.");

  const slumpMid = p.slump <= 50 ? 37.5 : 87.5;
  const water = interp2D(WATER_TABLE.rows, WATER_TABLE.cols, WATER_TABLE.data, slumpMid, p.maxAggSize);
  const wc = interp1D(WC_TABLE.strengths, WC_TABLE.ratios, p.targetStrength);
  const cement = water / wc;
  const caFraction = interp2D(CA_TABLE.rows, CA_TABLE.cols, CA_TABLE.data, p.maxAggSize, p.fmSand);
  const coarse = caFraction * p.unitWeightCA;
  const air = p.airPercent / 100;
  const waterVol = water / 1000;
  const cementVol = cement / (p.sgCement * 1000);
  const coarseVol = coarse / (p.sgCoarseAgg * 1000);
  const fineVol = 1 - waterVol - cementVol - coarseVol - air;
  if (!(fineVol > 0 && fineVol < 1)) {
    throw new RangeError("The selected inputs leave no feasible positive fine-aggregate volume. Review aggregate unit weight, specific gravities and air content.");
  }
  const fine = fineVol * p.sgFineAgg * 1000;
  return {
    waterContent: +water.toFixed(1),
    wcRatio: +wc.toFixed(3),
    cementContent: +cement.toFixed(1),
    coarseAggMass: +coarse.toFixed(1),
    fineAggMass: +fine.toFixed(1),
    totalMass: +(water + cement + coarse + fine).toFixed(1),
    volWater: +(waterVol * 1000).toFixed(1),
    volCement: +(cementVol * 1000).toFixed(1),
    volCA: +(coarseVol * 1000).toFixed(1),
    volFA: +(fineVol * 1000).toFixed(1),
    volAir: +(air * 1000).toFixed(1),
  };
}
