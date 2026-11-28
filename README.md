# Concrete Mix Designer

A React-based concrete proportioning demonstrator with site batching corrections and a browser-local quality-control log.

**Live application:** [Open Concrete Mix Designer](https://ahmad-akram7.github.io/Concrete-Mix-Designer/)  
**Source:** [Apps/](Apps/)  
**Application documentation:** [Apps/README.md](Apps/README.md)

## What it currently does

- Produces a preliminary absolute-volume estimate from a small, simplified lookup dataset.
- Scales constituent quantities for a selected batch volume.
- Reports aggregate free-water excess separately when moisture correction leaves no feasible water addition.
- Corrects SSD aggregate masses for measured stockpile moisture and absorption.
- Compares the preliminary water/cementitious ratio against a maximum value entered from the project specification.
- Records slump, temperature, fresh density, and 7-day / 28-day strength observations.
- Exports QC records to CSV and provides a print-to-PDF workflow.

## Engineering limitation

This is **not a complete ACI PRC-211.1-22 implementation**, not an approved mix-design package, and not a production-batching authority. The embedded proportioning lookup values are limited and illustrative. The application does not automatically evaluate all ACI 318 durability exposure requirements or determine ASTM/ACI acceptance.

Use actual material test data, the contract documents, qualified engineering review, and laboratory/field trial batches before relying on any mix. See the [full limitations and standards notes](Apps/README.md#important-calculation-assumptions-and-limitations).

## Run the application

```bash
cd Apps
npm install
npm run dev
```

Run calculation tests and build:

```bash
npm test
npm run build
```

GitHub Actions runs the same checks on changes to the application.
