'use strict';

require('dotenv').config();

const express = require('express');
const session = require('express-session');

const requestLogger = require('./middleware/requestLogger');
const errorHandler = require('./middleware/errorHandler');
const authRoutes = require('./routes/authRoutes');
const patientRoutes = require('./routes/patientRoutes');

const app = express();

app.use(express.json());
app.use(express.urlencoded({ extended: false }));

app.use(
  session({
    secret: process.env.SESSION_SECRET || 'dev-secret-change-in-prod',
    resave: false,
    saveUninitialized: false,
    cookie: {
      secure: process.env.NODE_ENV === 'production',
      httpOnly: true,
      maxAge: 60 * 60 * 1000, // 1 hour
    },
  })
);

app.use(requestLogger);

app.get('/health', (_req, res) => {
  res.json({ success: true, message: 'Cerner Node POC is running' });
});

app.use('/auth', authRoutes);
app.use('/patient', patientRoutes);

app.use((_req, res) => {
  res.status(404).json({ success: false, message: 'Route not found', status: 404 });
});

app.use(errorHandler);

module.exports = app;
