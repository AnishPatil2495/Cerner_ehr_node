'use strict';

const { createFhirClient } = require('./fhirClient');
const { mapPatient } = require('../utils/fhirMappers');
const logger = require('../utils/logger');

async function getPatient(patientId, accessToken) {
  logger.info('Fetching patient', { patientId });
  const client = createFhirClient(accessToken);
  const response = await client.get(`/Patient/${patientId}`);
  return mapPatient(response.data);
}

module.exports = { getPatient };
