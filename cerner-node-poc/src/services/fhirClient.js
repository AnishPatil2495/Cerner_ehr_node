'use strict';

const axios = require('axios');
const logger = require('../utils/logger');

const MAX_RETRIES = 2;
const RETRY_DELAY_MS = 500;

function createFhirClient(accessToken) {
  const client = axios.create({
    baseURL: process.env.FHIR_BASE_URL,
    headers: {
      Authorization: `Bearer ${accessToken}`,
      Accept: 'application/fhir+json',
    },
    timeout: 15000,
  });

  client.interceptors.request.use((config) => {
    logger.info('Outgoing FHIR request', { method: config.method?.toUpperCase(), url: config.url });
    return config;
  });

  client.interceptors.response.use(
    (response) => response,
    async (error) => {
      const config = error.config;
      config._retryCount = config._retryCount || 0;

      const isTransient = error.response?.status >= 500 || error.code === 'ECONNRESET';
      if (isTransient && config._retryCount < MAX_RETRIES) {
        config._retryCount += 1;
        logger.warn('Retrying FHIR request', { attempt: config._retryCount, url: config.url });
        await new Promise((resolve) => setTimeout(resolve, RETRY_DELAY_MS * config._retryCount));
        return client(config);
      }

      logger.error('FHIR request failed', {
        url: config.url,
        status: error.response?.status,
        message: error.message,
      });

      return Promise.reject(error);
    }
  );

  return client;
}

module.exports = { createFhirClient };
