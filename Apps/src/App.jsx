import { useMemo, useState } from "react";
import SiteTools from "./SiteTools.jsx";
import { computeMix } from "./mixCalculations.js";

const SCENARIOS = {
  standard: {
    label: "Standard structural",
    description: "General reinforced concrete",
    targetStrength: 30, slump: 75, maxAggSize: 20, fmSand: 2.6,
    sgCement: 3.15, sgFineAgg: 2.65, sgCoarseAgg: 2.7,
    unitWeightCA: 1600, airPercent: 1.5,
  },
  highStrength: {
    label: "High-strength",
    description: "Higher-strength member",
    targetStrength: 45, slump: 50, maxAggSize: 10, fmSand: 2.8,
    sgCement: 3.15, sgFineAgg: 2.68, sgCoarseAgg: 2.72,
    unitWeightCA: 1650, airPercent: 1,
  },
  massPlacement: {
    label: "Mass concrete",
    description: "Large-volume placement",
    targetStrength: 25, slump: 40, maxAggSize: 40, fmSand: 2.4,
    sgCement: 3.15, sgFineAgg: 2.6, sgCoarseAgg: 2.68,
    unitWeightCA: 1580, airPercent: 2,
  },
};

const MATERIALS = [
  { key: "sgCement", label: "Cement specific gravity", step: 0.01, min: 3, max: 3.3 },
  { key: "sgFineAgg", label: "Fine aggregate specific gravity", step: 0.01, min: 2.4, max: 2.9 },
  { key: "sgCoarseAgg", label: "Coarse aggregate specific gravity", step: 0.01, min: 2.4, max: 2.9 },
  { key: "unitWeightCA", label: "Coarse aggregate unit weight", unit: "kg/m³", step: 10, min: 1400, max: 1800 },
  { key: "airPercent", label: "Entrapped air", unit: "%", step: 0.1, min: 0.5, max: 5 },
];
const COMPONENTS = [
  { key: "volWater", label: "Water", color: "#4f91b8" },
  { key: "volCement", label: "Cement", color: "#d45b32" },
  { key: "volCA", label: "Coarse aggregate", color: "#718b78" },
  { key: "volFA", label: "Fine aggregate", color: "#b5a16f" },
  { key: "volAir", label: "Air", color: "#a4a7a5" },
];
const fmt = (n, digits = 1) => Number(n).toLocaleString("en", { minimumFractionDigits: digits, maximumFractionDigits: digits });

function Field({ label, unit, value, min, max, step, onChange }) {
  return (
    <label className="field">
      <span className="field-label">{label}{unit && <span className="field-unit">{unit}</span>}</span>
      <input type="number" min={min} max={max} step={step} value={value}
        onChange={(e) => onChange(e.target.value === "" ? "" : Number(e.target.value))} />
    </label>
  );
}

function SectionTitle({ number, children }) {
  return <div className="section-title"><span>{number}</span><h2>{children}</h2></div>;
}

export default function ConcreteMixDesigner() {
  const [params, setParams] = useState({ ...SCENARIOS.standard });
  const [activeScenario, setActiveScenario] = useState("standard");
  const [showMaterials, setShowMaterials] = useState(true);
  const set = (key) => (value) => {
    setActiveScenario("");
    setParams((current) => ({ ...current, [key]: value }));
  };

  const calculation = useMemo(() => {
    try {
      return { results: computeMix(params), error: "" };
    } catch (error) {
      return { results: null, error: error.message };
    }
  }, [params]);
  const { results, error: calculationError } = calculation;

  const loadScenario = (key) => {
    setActiveScenario(key);
    setParams({ ...SCENARIOS[key] });
  };
  const invalidMix = results && (results.volFA < 0 || !Number.isFinite(results.fineAggMass));
  const totalVolume = results ? COMPONENTS.reduce((sum, item) => sum + results[item.key], 0) : 1000;

  return (
    <main className="app-shell">
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=DM+Mono:wght@400;500&family=Manrope:wght@400;500;600;700;800&display=swap');
        :root{font-family:'Manrope',sans-serif;color:#17232d;background:#f4f7f9;font-synthesis:none;text-rendering:optimizeLegibility}
        *{box-sizing:border-box}body{margin:0;min-width:320px;background:#f4f7f9}button,input{font:inherit}
        .app-shell{min-height:100vh;background:#f4f7f9}
        .topbar{height:auto;min-height:68px;padding:0 clamp(20px,4vw,64px);display:flex;align-items:center;justify-content:space-between;border-bottom:1px solid #d8e0e5;background:#ffffff}
        .brand{display:flex;align-items:center;gap:12px}.brand-mark{width:30px;height:30px;border:1px solid #6d796d;border-radius:7px;display:grid;place-items:center;color:#425a49;font-family:'DM Mono',monospace;font-size:14px}
        .brand-name{font-size:13px;font-weight:700;letter-spacing:-.02em}.brand-sub{font-size:11px;color:#667784;margin-top:2px}
        .top-meta{font:11px 'DM Mono',monospace;color:#52616d;text-decoration:none}.source-link:hover{color:#174f78;text-decoration:underline}
        .page{max-width:1440px;margin:auto;padding:34px clamp(20px,4vw,64px) 48px}
        .intro{display:flex;justify-content:space-between;align-items:flex-end;gap:24px;margin-bottom:28px}
        .eyebrow{font:11px 'DM Mono',monospace;letter-spacing:0;text-transform:none;color:#174f78;margin-bottom:12px}
        h1{font-size:clamp(28px,4vw,42px);line-height:1.08;letter-spacing:-.025em;font-weight:600;margin:0;color:#222821}
        .intro-copy{max-width:540px;color:#52616d;font-size:13px;line-height:1.7;margin:12px 0 0}
        .method-tag{white-space:nowrap;border:1px solid #d8e0e5;border-radius:6px;padding:9px 12px;color:#5b695b;font:11px 'DM Mono',monospace}
        .scenario-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px;margin-bottom:22px}
        .scenario{min-height:76px;text-align:left;padding:14px 16px;border:1px solid #d8e0e5;border-radius:8px;background:#ffffff;color:#17232d;cursor:pointer;transition:border-color .15s,background .15s}
        .scenario:hover{border-color:#174f78}.scenario.active{border-color:#174f78;background:#eaf0f4}
        .scenario-title{font-size:12px;font-weight:700}.scenario-desc{font-size:11px;color:#667784;margin-top:5px}
        .workspace{display:grid;grid-template-columns:minmax(280px,350px) minmax(0,1fr);gap:18px;align-items:start}
        .panel{border:1px solid #d8e0e5;border-radius:10px;background:#ffffff;overflow:hidden}
        .panel-head{padding:18px 20px;border-bottom:1px solid #d8e0e5;display:flex;justify-content:space-between;align-items:center}
        .panel-head h2{font-size:13px;font-weight:700;margin:0}.panel-kicker{font:11px 'DM Mono',monospace;color:#667784}
        .input-body{padding:18px 20px 20px}.section-title{display:flex;align-items:center;gap:9px;margin:2px 0 15px}
        .section-title>span{font:11px 'DM Mono',monospace;color:#174f78}.section-title h2{font-size:11px;font-weight:800;margin:0}
        .field-grid{display:grid;grid-template-columns:1fr 1fr;gap:13px 12px}.field{display:block;min-width:0}
        .field-label{display:flex;justify-content:space-between;gap:6px;min-height:28px;font-size:11px;line-height:1.4;color:#52616d;font-weight:600}
        .field-unit{font:11px 'DM Mono',monospace;color:#667784;white-space:nowrap}
        .field input,.field select{width:100%;height:38px;border:1px solid #d9dcd3;border-radius:6px;background:#fff;padding:0 10px;color:#252b25;font:12px 'DM Mono',monospace;outline:none}
        .field input:focus{border-color:#174f78;box-shadow:0 0 0 3px #174f781a}
        .input-hint{margin:10px 0 0;color:#52616d;font-size:11px;line-height:1.5}.input-divider{height:1px;background:#e6ebef;margin:21px 0 18px}
        .toggle{display:flex;justify-content:space-between;align-items:center;width:100%;padding:0;background:none;border:0;color:#31382f;cursor:pointer;text-align:left}
        .toggle span{font-size:11px;font-weight:700}.toggle small{font:11px 'DM Mono',monospace;color:#667784}
        .material-fields{margin-top:17px}
        .reference-note{margin-top:20px;padding:12px 13px;border-radius:6px;background:#eaf0f4;color:#52616d;font-size:11px;line-height:1.65}
        .reference-note strong{display:block;color:#174f78;font-size:11px;margin-bottom:4px}
        .results{display:grid;gap:18px}
        .result-panel{padding:20px}
        .result-heading{display:flex;justify-content:space-between;align-items:center;gap:16px;margin-bottom:17px}
        .result-heading h2{font-size:13px;margin:0;font-weight:700}.result-heading p{margin:4px 0 0;font-size:11px;color:#667784}
        .unit-label{font:11px 'DM Mono',monospace;color:#667784}
        .metric-grid{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:9px;margin-bottom:18px}
        .metric{padding:13px 14px;background:#eaf0f4;border-radius:7px;min-width:0}
        .metric.primary{background:#eaf0f4;border:1px solid #d4e0e8}
        .metric-label{font-size:11px;color:#778074;font-weight:700;line-height:1.4;min-height:25px}
        .metric-value{font:20px 'DM Mono',monospace;letter-spacing:-.06em;color:#2f382f;margin-top:5px;white-space:nowrap}
        .metric-unit{font-size:11px;color:#667784;margin-top:3px}
        .mix-table{width:100%;border-collapse:collapse}.mix-table th{text-align:left;padding:9px 10px;border-bottom:1px solid #e6ebef;color:#667784;font:11px 'DM Mono',monospace;font-weight:400}
        .mix-table th:not(:first-child),.mix-table td:not(:first-child){text-align:right}
        .mix-table td{padding:11px 10px;border-bottom:1px solid #e6ebef;font-size:11px;color:#4d554b}
        .mix-table tr:last-child td{border-bottom:0}.mix-table td:not(:first-child){font:11px 'DM Mono',monospace;color:#30382f}
        .mix-name{display:flex;align-items:center;gap:9px}.swatch{width:7px;height:7px;border-radius:2px;flex:none}
        .volume-wrap{display:grid;grid-template-columns:minmax(0,1fr) 160px;gap:24px;align-items:center}
        .stacked-bar{height:16px;display:flex;overflow:hidden;border-radius:4px;background:#eceee8}
        .stacked-bar span{height:100%;min-width:1px}.volume-legend{display:grid;gap:9px;margin-top:17px}
        .legend-row{display:grid;grid-template-columns:10px minmax(0,1fr) auto;gap:8px;align-items:center;font-size:11px;color:#52616d}
        .legend-dot{width:7px;height:7px;border-radius:2px}.legend-value{font:11px 'DM Mono',monospace;color:#17232d}
        .volume-total{text-align:center;border-left:1px solid #e6ebef;padding-left:18px}.volume-total strong{display:block;font:25px 'DM Mono',monospace;letter-spacing:-.06em;color:#17232d}
        .volume-total span{font-size:11px;color:#667784}
        .warning{padding:12px 14px;background:#fff2ed;border:1px solid #edc6b6;border-radius:7px;color:#7c3c27;font-size:12px;line-height:1.6}
        .site-tools{display:grid;gap:16px;margin-top:18px}
        .site-panel{padding:20px}
        .site-grid{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:12px}
        .site-field{display:block;min-width:0}.site-field>span{display:flex;justify-content:space-between;gap:5px;min-height:28px;font-size:11px;line-height:1.4;color:#52616d;font-weight:600}
        .site-field small{font:11px 'DM Mono',monospace;color:#667784}.site-field input,.qc-form input,.qc-form textarea{width:100%;height:38px;border:1px solid #d9dcd3;border-radius:6px;background:#fff;padding:0 10px;color:#252b25;font:12px 'DM Mono',monospace;outline:none;min-width:0}
        .site-field input:focus,.qc-form input:focus,.qc-form textarea:focus{border-color:#174f78;box-shadow:0 0 0 3px #174f781a}
        .site-results{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:8px;margin-top:16px}.site-result{padding:12px;background:#eaf0f4;border-radius:7px;min-width:0}
        .site-result span{display:block;font-size:11px;color:#778074}.site-result strong{display:block;font:16px 'DM Mono',monospace;color:#17232d;margin-top:6px}.site-note{margin-top:14px;padding:11px 13px;background:#eaf0f4;border-radius:6px;color:#687264;font-size:11px;line-height:1.6}
        .site-ok{margin-top:14px;padding:12px 14px;background:#eaf0f4;border:1px solid #d4e0e8;border-radius:7px;color:#174f78;font-size:11px;line-height:1.6}
        .site-button{border:1px solid #d8e0e5;background:#ffffff;color:#17232d;border-radius:6px;padding:9px 12px;font-size:11px;font-weight:700;cursor:pointer}.site-button:disabled{opacity:.45;cursor:not-allowed}
        .qc-form{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:12px}.qc-form label{display:block;font-size:11px;color:#52616d;font-weight:600}.qc-form input{display:block;margin-top:6px}.qc-form textarea{display:block;height:70px;padding:10px;margin-top:6px;resize:vertical;font-family:Manrope,sans-serif}.qc-wide{grid-column:span 2}.qc-table-wrap{overflow-x:auto;margin-top:16px}.qc-table{min-width:650px}.qc-delete{border:0;background:transparent;color:#8a402d;cursor:pointer;font-size:11px}
        .footnote{padding:16px 2px 0;color:#667784;font-size:11px;line-height:1.6;display:flex;justify-content:space-between;gap:16px}
        .footnote a{color:#6e7d6b;text-decoration:none}
        @media(max-width:900px){.site-grid,.site-results,.qc-form{grid-template-columns:repeat(2,minmax(0,1fr))}.workspace{grid-template-columns:1fr}.input-body{padding-bottom:18px}.field-grid{grid-template-columns:repeat(3,minmax(0,1fr))}.metric-grid{grid-template-columns:repeat(2,minmax(0,1fr))}}
        @media(max-width:600px){.topbar{padding:12px 16px;gap:12px}.brand-sub{font-size:11px}.top-panel{min-width:0}.site-panel{padding:15px}.site-grid,.site-results,.qc-form{grid-template-columns:1fr 1fr}.qc-wide{grid-column:span 2}.topbar{height:60px}.top-meta{display:none}.page{padding-top:25px}.intro{display:block}.method-tag{display:inline-block;margin-top:15px}.scenario-grid{grid-template-columns:1fr;gap:7px}.scenario{min-height:62px}.field-grid{grid-template-columns:1fr 1fr}.result-panel{padding:15px}.metric-value{font-size:18px}.volume-wrap{grid-template-columns:1fr}.volume-total{border-left:0;border-top:1px solid #e6ebef;padding:13px 0 0}.footnote{display:block}.footnote span{display:block;margin-top:5px}}
      `}</style>

      <header className="topbar">
        <div className="brand">
          <div className="brand-mark">CM</div>
          <div><div className="brand-name">Concrete Mix Designer</div><div className="brand-sub">Engineering calculation workspace</div></div>
        </div>
        <a className="top-meta source-link" href="https://github.com/Ahmad-Akram7/Concrete-Mix-Designer" target="_blank" rel="noreferrer">Source repository ↗</a>
      </header>

      <div className="page">
        <section className="intro">
          <div>
            <div className="eyebrow">Concrete proportioning / 01</div>
            <h1>Design a concrete mix<br/>from material properties</h1>
            <p className="intro-copy">Explore preliminary constituent quantities using a simplified absolute-volume estimate. Use the site tools to correct aggregate moisture, scale a batch and record trial-batch results. This is not a complete ACI mix-design procedure.</p>
          </div>
          <div className="method-tag">PRELIMINARY ESTIMATE&nbsp; / &nbsp;1.00 m³</div>
        </section>

        <section className="scenario-grid" aria-label="Design presets">
          {Object.entries(SCENARIOS).map(([key, scenario], index) => (
            <button type="button" key={key} className={`scenario ${activeScenario === key ? "active" : ""}`} onClick={() => loadScenario(key)} aria-pressed={activeScenario === key}>
              <div className="scenario-title"><span style={{fontFamily:"'DM Mono',monospace",color:"#879282",marginRight:9}}>0{index + 1}</span>{scenario.label}</div>
              <div className="scenario-desc">{scenario.description}</div>
            </button>
          ))}
        </section>

        <div className="workspace">
          <section className="panel">
            <div className="panel-head"><h2>Design inputs</h2><span className="panel-kicker">EDIT PARAMETERS</span></div>
            <div className="input-body">
              <SectionTitle number="01">Design requirements</SectionTitle>
              <div className="field-grid">
                <Field label="Lookup strength" unit="MPa" value={params.targetStrength} min={25} max={45} step={1} onChange={set("targetStrength")} />
                <Field label="Slump" unit="mm" value={params.slump} min={25} max={100} step={5} onChange={set("slump")} />
                <label className="field"><span className="field-label">Max aggregate size<span className="field-unit">mm</span></span><select value={params.maxAggSize} onChange={(e) => set("maxAggSize")(Number(e.target.value))}><option value="10">10</option><option value="20">20</option><option value="40">40</option></select></label>
                <Field label="Sand fineness modulus" unit="FM" value={params.fmSand} min={2.2} max={3.2} step={0.05} onChange={set("fmSand")} />
              </div>
              <p className="input-hint">Supported slump ranges: 25–50 mm and 75–100 mm. The lookup is limited to 25–45 MPa and aggregate sizes of 10, 20 or 40 mm.</p><div className="input-divider"/>
              <button className="toggle" type="button" onClick={() => setShowMaterials((value) => !value)} aria-expanded={showMaterials}>
                <span>Material properties</span><small>{showMaterials ? "HIDE −" : "SHOW +"}</small>
              </button>
              {showMaterials && <div className="field-grid material-fields">
                {MATERIALS.map((field) => <Field key={field.key} {...field} value={params[field.key]} onChange={set(field.key)} />)}
              </div>}
              <div className="reference-note">
                <strong>Calculation limitations</strong>
                Simplified illustrative lookup values, not a complete ACI PRC-211.1-22 implementation. Input ranges are deliberately restricted to the available dataset. Confirm every proportion with current material tests and trial batches.
              </div>
            </div>
          </section>

          <section className="results">
            {results && !invalidMix ? <>
              <section className="panel result-panel">
                <div className="result-heading"><div><h2>Mix design summary</h2><p>Calculated quantities for the selected input set</p></div><span className="unit-label">PER 1 m³</span></div>
                <div className="metric-grid">
                  <div className="metric primary"><div className="metric-label">Water / cement ratio</div><div className="metric-value">{fmt(results.wcRatio,2)}</div><div className="metric-unit">by mass</div></div>
                  <div className="metric"><div className="metric-label">Cement content</div><div className="metric-value">{fmt(results.cementContent,0)}</div><div className="metric-unit">kg/m³</div></div>
                  <div className="metric"><div className="metric-label">Water content</div><div className="metric-value">{fmt(results.waterContent,0)}</div><div className="metric-unit">kg/m³</div></div>
                  <div className="metric"><div className="metric-label">Total batch mass</div><div className="metric-value">{fmt(results.totalMass,0)}</div><div className="metric-unit">kg/m³</div></div>
                </div>
                <table className="mix-table">
                  <thead><tr><th>Constituent</th><th>Mass (kg/m³)</th><th>Absolute volume (L)</th></tr></thead>
                  <tbody>
                    {[
                      ["Water",results.waterContent,results.volWater,"#4f91b8"],
                      ["Cement",results.cementContent,results.volCement,"#d45b32"],
                      ["Coarse aggregate",results.coarseAggMass,results.volCA,"#718b78"],
                      ["Fine aggregate",results.fineAggMass,results.volFA,"#b5a16f"],
                    ].map(([label,mass,volume,color]) => <tr key={label}><td><span className="mix-name"><i className="swatch" style={{background:color}}/>{label}</span></td><td>{fmt(mass)}</td><td>{fmt(volume)}</td></tr>)}
                  </tbody>
                </table>
              </section>

              <section className="panel result-panel">
                <div className="result-heading"><div><h2>Absolute volume distribution</h2><p>Proportion of the nominal 1,000-litre batch volume</p></div><span className="unit-label">L / m³</span></div>
                <div className="volume-wrap">
                  <div>
                    <div className="stacked-bar" role="img" aria-label={COMPONENTS.map((item) => `${item.label}: ${fmt(results[item.key])} litres`).join(", ")}>
                      {COMPONENTS.map((item) => <span key={item.key} style={{width:`${Math.max(0,results[item.key] / totalVolume * 100)}%`,background:item.color}} title={item.label}/>)}
                    </div>
                    <div className="volume-legend">
                      {COMPONENTS.map((item) => <div className="legend-row" key={item.key}><i className="legend-dot" style={{background:item.color}}/><span>{item.label}</span><strong className="legend-value">{fmt(results[item.key])} L</strong></div>)}
                    </div>
                  </div>
                  <div className="volume-total"><strong>{fmt(totalVolume,0)}</strong><span>litres total</span></div>
                </div>
              </section>
            </> : <div className="warning" role="alert">{calculationError || "The selected inputs do not produce a valid absolute-volume balance. Review the material properties."}</div>}
            {results && !invalidMix ? <SiteTools results={results} /> : null}
            <div className="footnote">
              <span>Preliminary educational estimate only. Not a code-compliant design or production approval.</span>
              <span>Educational estimate · Not an approved mix design</span>
            </div>
          </section>
        </div>
      </div>
    </main>
  );
}
