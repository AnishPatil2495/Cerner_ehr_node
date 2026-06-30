'use strict';

const { createFhirClient } = require('./fhirClient');
const { extractBundle, mapProcedure } = require('../utils/fhirMappers');
const logger = require('../utils/logger');

async function getProcedures(patientId, accessToken) {
  logger.info('Fetching procedures', { patientId });
  const client = createFhirClient(accessToken);
  const response = await client.get('/Procedure', { params: { patient: patientId } });
  return extractBundle(response.data).map(mapProcedure);
}

module.exports = { getProcedures };
