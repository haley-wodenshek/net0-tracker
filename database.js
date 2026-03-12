const Database = require('better-sqlite3');
const db = new Database('emissions.db');

// Create the emissions table if it doesn't exist
db.exec(`
  CREATE TABLE IF NOT EXISTS emissions (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    production_order_id TEXT NOT NULL,
    energy_kwh REAL NOT NULL,
    co2e_kg REAL NOT NULL,
    region TEXT NOT NULL,
    emission_factor REAL NOT NULL,
    recorded_at TEXT NOT NULL
  )
`);

// Create facilities table
db.exec(`
  CREATE TABLE IF NOT EXISTS facilities (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    address TEXT NOT NULL,
    state TEXT NOT NULL,
    region TEXT NOT NULL,
    created_at TEXT NOT NULL
  )
`);

// Create emission factors table per region
db.exec(`
  CREATE TABLE IF NOT EXISTS emission_factors (
    region TEXT PRIMARY KEY,
    kg_co2e_per_kwh REAL NOT NULL,
    source TEXT NOT NULL
  )
`);

// Seed regional emission factors (kg CO2e per kWh, EPA eGRID 2022)
const seedFactors = db.prepare(`
  INSERT OR IGNORE INTO emission_factors (region, kg_co2e_per_kwh, source) VALUES (?, ?, ?)
`);
seedFactors.run('US_AVERAGE',  0.386, 'EPA eGRID 2022');
seedFactors.run('NEWE',        0.270, 'EPA eGRID 2022 — New England (MA, CT, RI, VT, NH, ME)');
seedFactors.run('NYUP',        0.208, 'EPA eGRID 2022 — New York');
seedFactors.run('RFCW',        0.517, 'EPA eGRID 2022 — Midwest (OH, IN, MI, WI)');
seedFactors.run('SRSO',        0.493, 'EPA eGRID 2022 — Southeast (GA, AL, MS)');
seedFactors.run('WECC_CA',     0.196, 'EPA eGRID 2022 — California');
seedFactors.run('ERCOT',       0.393, 'EPA eGRID 2022 — Texas');

module.exports = db;
