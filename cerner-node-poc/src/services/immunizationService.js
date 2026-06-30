'use strict';

const { createFhirClient } = require('./fhirClient');
const { extractBundle, mapImmunization } = require('../utils/fhirMappers');
const logger = require('../utils/logger');

async function getImmunizations(patientId, accessToken) {
  logger.info('Fetching immunizations', { patientId });
  const client = createFhirClient(accessToken);
  const response = await client.get('/Immunization', { params: { patient: patientId } });
  return extractBundle(response.data).map(mapImmunization);
}

module.exports = { getImmunizations };
