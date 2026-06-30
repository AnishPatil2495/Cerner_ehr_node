'use strict';

const { createFhirClient } = require('./fhirClient');
const { extractBundle, mapCondition } = require('../utils/fhirMappers');
const logger = require('../utils/logger');

async function getConditions(patientId, accessToken) {
  logger.info('Fetching conditions', { patientId });
  const client = createFhirClient(accessToken);
  const response = await client.get('/Condition', { params: { patient: patientId } });
  return extractBundle(response.data).map(mapCondition);
}

module.exports = { getConditions };
