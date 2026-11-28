import { useEffect, useMemo, useState } from "react";
import { calculateMoistureCorrection } from "./siteCalculations.js";

const STORAGE_KEY = "concrete-mix-designer-qc-v1";
const emptyRecord = () => ({
  batchId: "",
  testDate: new Date(Date.now() - new Date().getTimezoneOffset() * 60000).toISOString().slice(0, 10),
  slump: "",
  temperature: "",
  density: "",
  strength7: "",
  strength28: "",
  notes: "",
});
const fmt = (value, digits = 1) => Number(value).toLocaleString("en", {
  minimumFractionDigits: digits,
  maximumFractionDigits: digits,
});

function NumberField({ label, unit, value, onChange, min = 0, max = 100, step = 0.1 }) {
  return <label className="site-field">
    <span>{label}{unit ? <small>{unit}</small> : null}</span>
    <input type="number" min={min} max={max} step={step} value={value}
      onChange={(event) => onChange(event.target.value)} />
  </label>;
}

export default function SiteTools({ results }) {
  const [batchVolume, setBatchVolume] = useState("1");
  const [fineMoisture, setFineMoisture] = useState("4");
  const [fineAbsorption, setFineAbsorption] = useState("1");
  const [coarseMoisture, setCoarseMoisture] = useState("1");
  const [coarseAbsorption, setCoarseAbsorption] = useState("0.5");
  const [maxWcm, setMaxWcm] = useState("");
  const [storageWarning, setStorageWarning] = useState("");
  const [records, setRecords] = useState(() => {
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      const parsed = saved ? JSON.parse(saved) : [];
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  });
  const [qc, setQc] = useState(emptyRecord);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(records));
    } catch {
      setStorageWarning("Could not save QC records in this browser. Export a CSV backup.");
    }
  }, [records]);

  const moisture = useMemo(() => {
    if (!results) return null;
    const raw = [fineMoisture, fineAbsorption, coarseMoisture, coarseAbsorption, batchVolume];
    if (raw.some((value) => String(value).trim() === "")) return { valid: false };
    try {
      const correction = calculateMoistureCorrection({
        fineSSDMass: results.fineAggMass,
        coarseSSDMass: results.coarseAggMass,
        designWater: results.waterContent,
        batchVolume: Number(batchVolume),
        fineMoisture: Number(fineMoisture),
        fineAbsorption: Number(fineAbsorption),
        coarseMoisture: Number(coarseMoisture),
        coarseAbsorption: Number(coarseAbsorption),
      });
      return {
        valid: true,
        fineWet: correction.fineWetMass,
        coarseWet: correction.coarseWetMass,
        cement: results.cementContent * correction.batchVolume,
        addedWater: correction.waterToAdd,
        excessFreeWater: correction.excessFreeWater,
        freeWater: correction.totalFreeWater,
        designWater: correction.designWater,
      };
    } catch {
      return { valid: false };
    }
  }, [results, batchVolume, fineMoisture, fineAbsorption, coarseMoisture, coarseAbsorption]);

  const limit = maxWcm.trim() === "" ? null : Number(maxWcm);
  const limitValid = limit === null || (Number.isFinite(limit) && limit > 0 && limit <= 1.5);
  const updateQc = (key, value) => setQc((current) => ({ ...current, [key]: value }));

  const addRecord = (event) => {
    event.preventDefault();
    const required = ["batchId", "testDate", "slump", "temperature", "density"];
    const numeric = ["slump", "temperature", "density", "strength7", "strength28"];
    if (required.some((key) => String(qc[key]).trim() === "")) return;
    if (numeric.some((key) => qc[key] !== "" && !Number.isFinite(Number(qc[key])))) return;
    setRecords((current) => [{ ...qc, id: String(Date.now()) + "-" + current.length }, ...current]);
    setQc(emptyRecord());
  };

  const exportCsv = () => {
    const columns = ["batchId", "testDate", "slump", "temperature", "density", "strength7", "strength28", "notes"];
    const quote = (value) => '"' + String(value ?? "").replaceAll('"', '""') + '"';
    const csv = [columns.join(","), ...records.map((record) => columns.map((key) => quote(record[key])).join(","))].join("\r\n");
    const url = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = "concrete-qc-records.csv";
    link.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  return <section className="site-tools">
    <section className="panel site-panel">
      <div className="result-heading">
        <div><h2>Site batching correction</h2><p>SSD-to-wet aggregate weights and added-water correction</p></div>
        <button className="site-button" type="button" onClick={() => window.print()}>Print / save PDF</button>
      </div>
      <div className="site-grid">
        <NumberField label="Batch volume" unit="m³" value={batchVolume} onChange={setBatchVolume} min={0.01} max={1000} step={0.1} />
        <NumberField label="Fine aggregate moisture" unit="%" value={fineMoisture} onChange={setFineMoisture} max={30} />
        <NumberField label="Fine aggregate absorption" unit="%" value={fineAbsorption} onChange={setFineAbsorption} max={15} />
        <NumberField label="Coarse aggregate moisture" unit="%" value={coarseMoisture} onChange={setCoarseMoisture} max={15} />
        <NumberField label="Coarse aggregate absorption" unit="%" value={coarseAbsorption} onChange={setCoarseAbsorption} max={15} />
      </div>
      {moisture?.valid ? <>
        <div className="site-results">
          <div className="site-result"><span>Wet fine aggregate</span><strong>{fmt(moisture.fineWet)} kg</strong></div>
          <div className="site-result"><span>Wet coarse aggregate</span><strong>{fmt(moisture.coarseWet)} kg</strong></div>
          <div className="site-result"><span>Cement</span><strong>{fmt(moisture.cement)} kg</strong></div>
          <div className="site-result"><span>{moisture.excessFreeWater > 0 ? "Water to add" : "Water to add"}</span><strong>{fmt(moisture.addedWater)} kg</strong></div>
        </div>
        {moisture.excessFreeWater > 0 ? <div className="warning">The aggregates contribute {fmt(moisture.excessFreeWater)} kg more free water than the design mixing-water allowance. The calculated water addition is zero. Do not batch from this result until the stockpiles are conditioned or the mix is reviewed.</div> : <div className="site-note">Stockpile free-water contribution: {fmt(moisture.freeWater)} kg. Design mixing water: {fmt(moisture.designWater)} kg. A negative free-water contribution means the aggregates are below SSD, so the calculated water addition includes their absorption deficit.</div>}
      </> : <div className="warning">Check the moisture inputs and batch volume. The corrected added-water quantity is negative or an input is outside the supported range.</div>}
      <div className="site-note">Assumption: mix proportions are SSD aggregate masses; moisture and absorption are percentages of oven-dry mass. Use current laboratory or site test results, not the example defaults, before batching.</div>
    </section>

    <section className="panel site-panel">
      <div className="result-heading"><div><h2>Project requirement check</h2><p>Enter the maximum w/cm from the governing project specification</p></div></div>
      <div style={{ maxWidth: 260 }}>
        <NumberField label="Specified maximum w/cm" unit="ratio" value={maxWcm} onChange={setMaxWcm} min={0.1} max={1.5} step={0.01} />
      </div>
      {!limitValid ? <div className="warning">Enter a valid project limit between 0.10 and 1.50.</div> :
        limit === null ? <div className="site-note">No project limit entered. Durability compliance cannot be assessed without the actual exposure class and project specification.</div> :
        results.wcRatio > limit ? <div className="warning">Preliminary ratio {fmt(results.wcRatio, 3)} exceeds the entered project maximum of {fmt(limit, 3)}.</div> :
        <div className="site-ok">Preliminary ratio {fmt(results.wcRatio, 3)} does not exceed the entered maximum of {fmt(limit, 3)}. This single comparison does not establish code compliance or mix approval.</div>}
    </section>

    <section className="panel site-panel">
      <div className="result-heading">
        <div><h2>Trial batch and site QC log</h2><p>Fresh-concrete observations and strength results, saved in this browser</p></div>
        <button className="site-button" type="button" onClick={exportCsv} disabled={!records.length}>Export CSV</button>
      </div>
      <form className="qc-form" onSubmit={addRecord}>
        <label>Batch / sample ID<input required value={qc.batchId} onChange={(e) => updateQc("batchId", e.target.value)} placeholder="e.g. TB-001" /></label>
        <label>Test date<input required type="date" value={qc.testDate} onChange={(e) => updateQc("testDate", e.target.value)} /></label>
        <label>Slump (mm)<input required type="number" min="0" step="1" value={qc.slump} onChange={(e) => updateQc("slump", e.target.value)} /></label>
        <label>Temperature (°C)<input required type="number" step="0.1" value={qc.temperature} onChange={(e) => updateQc("temperature", e.target.value)} /></label>
        <label>Fresh density (kg/m³)<input required type="number" min="0" step="1" value={qc.density} onChange={(e) => updateQc("density", e.target.value)} /></label>
        <label>7-day strength (MPa)<input type="number" min="0" step="0.1" value={qc.strength7} onChange={(e) => updateQc("strength7", e.target.value)} /></label>
        <label>28-day strength (MPa)<input type="number" min="0" step="0.1" value={qc.strength28} onChange={(e) => updateQc("strength28", e.target.value)} /></label>
        <label className="qc-wide">Notes<textarea value={qc.notes} onChange={(e) => updateQc("notes", e.target.value)} placeholder="Materials, location, curing, test standard, deviations…" /></label>
        <div className="qc-wide"><button className="site-button" type="submit">Add QC record</button></div>
      </form>
      {storageWarning ? <div className="warning">{storageWarning}</div> : null}
      <div className="qc-table-wrap">
        {records.length ? <table className="mix-table qc-table">
          <thead><tr><th>Sample</th><th>Date</th><th>Slump</th><th>Temp.</th><th>Density</th><th>7-day</th><th>28-day</th><th></th></tr></thead>
          <tbody>{records.map((record) => <tr key={record.id}>
            <td>{record.batchId}</td><td>{record.testDate}</td><td>{record.slump}</td><td>{record.temperature}</td><td>{record.density}</td><td>{record.strength7 || "—"}</td><td>{record.strength28 || "—"}</td>
            <td><button className="qc-delete" type="button" onClick={() => setRecords((current) => current.filter((item) => item.id !== record.id))}>Delete</button></td>
          </tr>)}</tbody>
        </table> : <div className="site-note">No QC records yet. Add a trial-batch or site sample above.</div>}
      </div>
      <div className="site-note">This is a record-keeping aid, not an ASTM/ACI acceptance evaluator. Records are stored locally in this browser; export backups regularly. Acceptance requires the governing specification and applicable test procedures.</div>
    </section>
  </section>;
}
