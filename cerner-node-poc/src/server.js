'use strict';

require('dotenv').config();

const app = require('./app');
const logger = require('./utils/logger');

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
  logger.info(`Cerner Node POC server started`, { port: PORT, env: process.env.NODE_ENV || 'development' });
  logger.info(`Health check: http://localhost:${PORT}/health`);
  logger.info(`Start OAuth flow: http://localhost:${PORT}/auth/login`);
});
