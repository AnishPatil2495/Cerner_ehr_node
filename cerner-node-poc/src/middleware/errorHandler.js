'use strict';

const logger = require('../utils/logger');

function errorHandler(err, req, res, _next) {
  let status = err.status || 500;
  let message = err.message || 'Internal Server Error';
  let details = null;

  if (err.isAxiosError) {
    status = err.response?.status || 502;
    message = 'Cerner FHIR API request failed';
    details = err.response?.data?.issue?.[0]?.diagnostics || err.response?.data || err.message;
  }

  logger.error('Request error', {
    method: req.method,
    url: req.originalUrl,
    status,
    message,
    stack: err.stack,
  });

  res.status(status).json({
    success: false,
    message,
    details,
    status,
  });
}

module.exports = errorHandler;
