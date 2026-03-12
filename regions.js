// Maps US states to EPA eGRID subregions
// Source: EPA eGRID 2022 subregion state assignments
const stateToRegion = {
  ME: 'NEWE', NH: 'NEWE', VT: 'NEWE', MA: 'NEWE', RI: 'NEWE', CT: 'NEWE',
  NY: 'NYUP',
  CA: 'WECC_CA',
  TX: 'ERCOT',
  OH: 'RFCW', IN: 'RFCW', MI: 'RFCW', WI: 'RFCW',
  GA: 'SRSO', AL: 'SRSO', MS: 'SRSO',
};

function getRegionForState(state) {
  const code = state.trim().toUpperCase();
  return stateToRegion[code] || 'US_AVERAGE';
}

module.exports = { getRegionForState };
