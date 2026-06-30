'use strict';

const { createFhirClient } = require('./fhirClient');
const { extractBundle, mapMedication } = require('../utils/fhirMappers');
const logger = require('../utils/logger');

async function getMedications(patientId, accessToken) {
  logger.info('Fetching medications', { patientId });
  const client = createFhirClient(accessToken);
  const response = await client.get('/MedicationRequest', { params: { patient: patientId } });
  return extractBundle(response.data).map(mapMedication);
}

module.exports = { getMedications };
