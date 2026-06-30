'use strict';

const logger = require('../utils/logger');

function requestLogger(req, res, next) {
  const start = Date.now();

  res.on('finish', () => {
    logger.info('Incoming request', {
      method: req.method,
      url: req.originalUrl,
      status: res.statusCode,
      responseTimeMs: Date.now() - start,
      ip: req.ip,
    });
  });

  next();
}

module.exports = requestLogger;
