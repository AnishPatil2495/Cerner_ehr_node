'use strict';

const { createFhirClient } = require('./fhirClient');
const { extractBundle, mapObservation, mapVital } = require('../utils/fhirMappers');
const { VITAL_LOINC_CODES } = require('../constants/fhirCodes');
const logger = require('../utils/logger');

async function getObservations(patientId, accessToken) {
  logger.info('Fetching observations', { patientId });
  const client = createFhirClient(accessToken);
  const response = await client.get('/Observation', { params: { patient: patientId } });
  return extractBundle(response.data).map(mapObservation);
}

async function getVitals(patientId, accessToken) {
  logger.info('Fetching vitals', { patientId });
  const client = createFhirClient(accessToken);
  const response = await client.get('/Observation', {
    params: { patient: patientId, category: 'vital-signs' },
  });
  const resources = extractBundle(response.data);
  return resources
    .filter((o) => {
      const code = o.code?.coding?.find((c) => c.system === 'http://loinc.org')?.code;
      return code && VITAL_LOINC_CODES.includes(code);
    })
    .map(mapVital);
}

async function getLabs(patientId, accessToken) {
  logger.info('Fetching lab results', { patientId });
  const client = createFhirClient(accessToken);
  const response = await client.get('/Observation', {
    params: { patient: patientId, category: 'laboratory' },
  });
  return extractBundle(response.data).map(mapObservation);
}

module.exports = { getObservations, getVitals, getLabs };
