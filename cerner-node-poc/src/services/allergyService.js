'use strict';

const { createFhirClient } = require('./fhirClient');
const { extractBundle, mapAllergy } = require('../utils/fhirMappers');
const logger = require('../utils/logger');

async function getAllergies(patientId, accessToken) {
  logger.info('Fetching allergies', { patientId });
  const client = createFhirClient(accessToken);
  const response = await client.get('/AllergyIntolerance', { params: { patient: patientId } });
  return extractBundle(response.data).map(mapAllergy);
}

module.exports = { getAllergies };
