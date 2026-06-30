'use strict';

const authConfig = {
  clientId: process.env.CLIENT_ID,
  clientSecret: process.env.CLIENT_SECRET,
  redirectUri: process.env.REDIRECT_URI,
  authorizationUrl: process.env.AUTHORIZATION_URL,
  tokenUrl: process.env.TOKEN_URL,
  fhirBaseUrl: process.env.FHIR_BASE_URL,
  scopes: [
    'openid',
    'profile',
    'fhirUser',
    'launch/patient',
    'patient/Patient.read',
    'patient/AllergyIntolerance.read',
    'patient/MedicationRequest.read',
    'patient/Condition.read',
    'patient/Observation.read',
    'patient/Encounter.read',
    'patient/Appointment.read',
    'patient/DiagnosticReport.read',
    'patient/Procedure.read',
    'patient/Immunization.read',
    'online_access',
  ],
};

function validateAuthConfig() {
  const required = ['clientId', 'authorizationUrl', 'tokenUrl', 'fhirBaseUrl', 'redirectUri'];
  const missing = required.filter((key) => !authConfig[key]);
  if (missing.length > 0) {
    throw new Error(`Missing required auth config: ${missing.join(', ')}. Check your .env file.`);
  }
}

module.exports = { authConfig, validateAuthConfig };
