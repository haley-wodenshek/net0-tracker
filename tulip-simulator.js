// Simulates Tulip automatically calling your API when a production order closes
// In a real Tulip setup, this logic lives in a Tulip Connector triggered by an automation

const productionOrders = [
  { facility_id: 1, production_order_id: 'PO-002', energy_kwh: 200 },
  { facility_id: 1, production_order_id: 'PO-003', energy_kwh: 85  },
  { facility_id: 1, production_order_id: 'PO-004', energy_kwh: 320 },
];

async function logEmissionsForOrder(order) {
  const response = await fetch('http://localhost:3000/emissions', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(order)
  });

  const data = await response.json();
  console.log(`✓ ${data.production_order_id} — ${data.energy_kwh} kWh → ${data.co2e_kg} kg CO2e`);
}

async function simulateTulipOrders() {
  console.log('Tulip simulator: processing closed production orders...\n');

  for (const order of productionOrders) {
    await logEmissionsForOrder(order);
  }

  console.log('\nAll orders processed. Check DBeaver to see the new rows.');
}

simulateTulipOrders();
