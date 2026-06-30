'use strict';

const { createFhirClient } = require('./fhirClient');
const { extractBundle, mapAppointment } = require('../utils/fhirMappers');
const logger = require('../utils/logger');

async function getAppointments(patientId, accessToken) {
  logger.info('Fetching appointments', { patientId });
  const client = createFhirClient(accessToken);
  const response = await client.get('/Appointment', { params: { patient: patientId } });
  return extractBundle(response.data).map(mapAppointment);
}

module.exports = { getAppointments };
