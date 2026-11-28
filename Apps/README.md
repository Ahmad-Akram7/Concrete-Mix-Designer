# Concrete Mix Designer

A browser-based concrete proportioning demonstrator with preliminary mix estimates, site-batching moisture corrections, and a lightweight quality-control record log.

> **Engineering status:** This application is an educational and preliminary estimation tool. Its current embedded lookup dataset is simplified and incomplete. It is **not a complete implementation of ACI PRC-211.1-22**, does not establish code compliance, and must not be used as an approved production mix design. Validate proportions with actual project materials, trial batches, and the governing project specification.

## Live application

[Open the Concrete Mix Designer](https://ahmad-akram7.github.io/Concrete-Mix-Designer/)

## Current capabilities

### Preliminary mix estimate
- Absolute-volume calculation for a nominal 1 m³ mixture
- Editable strength lookup input, slump category, nominal maximum aggregate size, sand fineness modulus, specific gravities, coarse aggregate dry-rodded unit weight, and air content
- Live constituent masses and absolute-volume breakdown
- Guardrails that stop calculation outside the embedded strength, aggregate-size, and fineness-modulus lookup ranges

### Site batching
- Batch scaling by selected concrete volume
- Fine and coarse aggregate moisture and absorption inputs
- SSD-to-wet aggregate mass conversion
- Free-water contribution and corrected water-to-add quantity
- Explicit warning when aggregate free water exceeds the design water allowance; the app reports zero water addition and the excess separately
- Print-friendly output that can be saved as PDF through the browser

### Trial-batch and site QC log
- Batch/sample ID and test date
- Slump, fresh concrete temperature, fresh density, 7-day strength, and 28-day strength fields
- Notes for material source, curing, test method, and deviations
- Browser-local record storage and CSV export

### Project requirement check
- Manual comparison of the preliminary water/cementitious ratio with a maximum w/cm entered from the project specification
- No default exposure limit is assumed; the user must enter the governing value

## Important calculation assumptions and limitations

The current preliminary proportioning engine retains a small illustrative lookup dataset from the original project. It is deliberately not represented as the complete ACI PRC-211.1-22 procedure.

- The strength-to-ratio dataset contains only three strength points (25, 35, and 45 MPa).
- The mixing-water lookup is reduced to two slump categories and three aggregate sizes.
- The coarse-aggregate fraction lookup is limited to aggregate sizes 10, 20, and 40 mm and sand fineness modulus 2.4–2.8.
- Values outside the supported strength, aggregate-size, slump and fineness-modulus ranges are blocked rather than silently clamped.
- The current engine does not fully proportion supplementary cementitious materials, chemical admixtures, blended binders, or aggregate gradation combinations.
- Exposure classes, chloride limits, sulfate exposure, freeze-thaw requirements, alkali-silica reaction, shrinkage, heat of hydration, and other project durability criteria are not automatically evaluated.
- The manual maximum w/cm check is only a comparison against a value entered by the user. It is not an exposure-class compliance engine.
- The moisture correction assumes that design aggregate masses are in saturated-surface-dry (SSD) condition and that total moisture and absorption are both expressed as percentages of oven-dry aggregate mass. If free water exceeds the design mixing-water allowance, the app reports the excess and sets added water to zero; the stockpile must be conditioned or the mix reviewed before batching.
- The QC log stores observations. It does not decide acceptance, calculate statistical strength compliance, or approve a mix for production.
- QC records are stored in the current browser's local storage. They are not synchronized to a server; export CSV backups regularly.

**Do not use the example moisture values as site measurements.** Obtain current moisture, absorption, specific gravity, grading, and unit-weight test results for the actual material stockpiles.

## Standards and technical references

The following documents are relevant to a future fully validated implementation. Always check the edition specified by the contract and the latest publisher status before use.

- **ACI PRC-211.1-22** — *Selecting Proportions for Normal-Density and High-Density Concrete—Guide*. Covers proportioning using absolute volumes, aggregate grading, workability, strength, durability, admixtures, supplementary cementitious materials, and trial-batch adjustments.
- **ACI CODE-318-25** — *Building Code Requirements for Structural Concrete*. Structural concrete requirements, including durability and exposure-related provisions where adopted by the project.
- **ASTM C33/C33M** — Concrete aggregates specification.
- **ASTM C127 and C128** — Coarse and fine aggregate relative density and absorption.
- **ASTM C136/C136M** — Sieve analysis of fine and coarse aggregates.
- **ASTM C566** — Total evaporable moisture content of aggregate.
- **ASTM C143/C143M** — Slump of concrete.
- **ASTM C138/C138M** — Density (unit weight), yield, and gravimetric air content of fresh concrete.
- **ASTM C172/C172M** — Sampling freshly mixed concrete.
- **ASTM C1064/C1064M** — Temperature of freshly mixed concrete.
- **ASTM C31/C31M** — Making and curing concrete test specimens in the field.
- **ASTM C39/C39M** — Compressive strength of cylindrical concrete specimens.

Publisher references:
- [ACI PRC-211.1-22](https://www.concrete.org/store/productdetail.aspx?ItemID=211122)
- [ACI Committee 211 — Proportioning Concrete Mixtures](https://www.concrete.org/getinvolved/committees/directoryofcommittees/acommitteehome/committee_code/c0021100.aspx)
- [ASTM Cement and Concrete Standards](https://www.astm.org/products-services/standards-and-publications/standards/cement-standards-and-concrete-standards.html)

## Run locally

Requirements: Node.js 20 or later recommended.

```bash
cd Apps
npm install
npm run dev
```

Create a production build:

```bash
npm run build
```

Preview the production build:

```bash
npm run preview
```

## Project structure

```
Apps/
├── src/
│   ├── App.jsx          # Preliminary mix estimate and interface
│   ├── SiteTools.jsx    # Batch moisture correction and QC log
│   └── main.jsx         # React entry point
├── index.html
├── package.json
└── README.md
```

## Development roadmap

- [ ] Replace illustrative lookup arrays with a fully documented, licensed, and independently checked ACI PRC-211.1-22 calculation workflow.
- [ ] Add combined aggregate grading and test-report data capture.
- [ ] Add project-specific exposure-class and durability checks with verified code tables.
- [ ] Add cementitious-material and chemical-admixture proportioning.
- [ ] Add trial-batch adjustment calculations and yield reconciliation.
- [ ] Add specimen-level strength records and configurable acceptance evaluation tied to the governing specification.
- [ ] Add mix revision history, project metadata, and signed approval workflow.
- [ ] Add a structured mix-design report with assumptions, test sources, revisions, and warnings.

## License

MIT. See [LICENSE](LICENSE).

## Author

Ahmad Akram — [GitHub](https://github.com/Ahmad-Akram7)
