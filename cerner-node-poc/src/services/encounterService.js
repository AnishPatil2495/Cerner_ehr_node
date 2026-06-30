'use strict';

const { createFhirClient } = require('./fhirClient');
const { extractBundle, mapEncounter } = require('../utils/fhirMappers');
const logger = require('../utils/logger');

async function getEncounters(patientId, accessToken) {
  logger.info('Fetching encounters', { patientId });
  const client = createFhirClient(accessToken);
  const response = await client.get('/Encounter', { params: { patient: patientId } });
  return extractBundle(response.data).map(mapEncounter);
}

module.exports = { getEncounters };
