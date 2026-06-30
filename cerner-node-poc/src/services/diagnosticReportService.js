'use strict';

const { createFhirClient } = require('./fhirClient');
const { extractBundle, mapDiagnosticReport } = require('../utils/fhirMappers');
const logger = require('../utils/logger');

async function getDiagnosticReports(patientId, accessToken) {
  logger.info('Fetching diagnostic reports', { patientId });
  const client = createFhirClient(accessToken);
  const response = await client.get('/DiagnosticReport', { params: { patient: patientId } });
  return extractBundle(response.data).map(mapDiagnosticReport);
}

module.exports = { getDiagnosticReports };
