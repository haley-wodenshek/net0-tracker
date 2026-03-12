const express = require('express');
const db = require('./database');
const { getRegionForState } = require('./regions');

const app = express();
app.use(express.json());
app.use(express.static('public'));

// POST /emissions — log a new emissions entry
app.post('/emissions', (req, res) => {
  const { facility_id, production_order_id, energy_kwh } = req.body;

  if (!facility_id || !production_order_id || !energy_kwh) {
    return res.status(400).json({ error: 'facility_id, production_order_id, and energy_kwh are required' });
  }

  const facility = db.prepare('SELECT * FROM facilities WHERE id = ?').get(facility_id);
  if (!facility) {
    return res.status(400).json({ error: `Facility ${facility_id} not found. Register it first via POST /facilities` });
  }

  const factor = db.prepare('SELECT * FROM emission_factors WHERE region = ?').get(facility.region);
  const co2e_kg = Math.round(energy_kwh * factor.kg_co2e_per_kwh * 100) / 100;
  const recorded_at = new Date().toISOString();

  const result = db.prepare(`
    INSERT INTO emissions (production_order_id, energy_kwh, co2e_kg, region, emission_factor, recorded_at)
    VALUES (?, ?, ?, ?, ?, ?)
  `).run(production_order_id, energy_kwh, co2e_kg, facility.region, factor.kg_co2e_per_kwh, recorded_at);

  res.status(201).json({
    id: result.lastInsertRowid,
    facility: facility.name,
    facility_state: facility.state,
    production_order_id,
    energy_kwh,
    region: facility.region,
    emission_factor: factor.kg_co2e_per_kwh,
    co2e_kg,
    recorded_at
  });
});

// POST /facilities — register a facility by address, auto-assign eGRID region
app.post('/facilities', (req, res) => {
  const { name, address, state } = req.body;

  if (!name || !address || !state) {
    return res.status(400).json({ error: 'name, address, and state are required' });
  }

  const region = getRegionForState(state);
  const factor = db.prepare('SELECT * FROM emission_factors WHERE region = ?').get(region);
  const created_at = new Date().toISOString();

  const result = db.prepare(`
    INSERT INTO facilities (name, address, state, region, created_at)
    VALUES (?, ?, ?, ?, ?)
  `).run(name, address, state.toUpperCase(), region, created_at);

  res.status(201).json({
    id: result.lastInsertRowid,
    name,
    address,
    state: state.toUpperCase(),
    region,
    emission_factor: factor.kg_co2e_per_kwh,
    emission_factor_source: factor.source
  });
});

// GET /facilities — list all registered facilities
app.get('/facilities', (req, res) => {
  const rows = db.prepare('SELECT * FROM facilities ORDER BY created_at DESC').all();
  res.json(rows);
});

// GET /emission-factors — list all available regions and their factors
app.get('/emission-factors', (req, res) => {
  const factors = db.prepare('SELECT * FROM emission_factors ORDER BY region').all();
  res.json(factors);
});

// GET /emissions — retrieve all logged emissions
app.get('/emissions', (req, res) => {
  const rows = db.prepare('SELECT * FROM emissions ORDER BY recorded_at DESC').all();
  res.json(rows);
});

// GET /emissions/summary — total CO2e overall and per production order
app.get('/emissions/summary', (req, res) => {
  const total = db.prepare('SELECT ROUND(SUM(co2e_kg), 2) as total_co2e_kg, ROUND(SUM(energy_kwh), 2) as total_energy_kwh, COUNT(*) as total_orders FROM emissions').get();

  const byOrder = db.prepare('SELECT production_order_id, ROUND(SUM(energy_kwh), 2) as energy_kwh, ROUND(SUM(co2e_kg), 2) as co2e_kg FROM emissions GROUP BY production_order_id ORDER BY co2e_kg DESC').all();

  res.json({ summary: total, by_order: byOrder });
});

app.listen(3000, () => {
  console.log('net0-tracker running on http://localhost:3000');
});
