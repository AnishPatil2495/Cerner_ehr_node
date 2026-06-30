'use strict';

const patientService = require('../services/patientService');
const allergyService = require('../services/allergyService');
const medicationService = require('../services/medicationService');
const conditionService = require('../services/conditionService');
const observationService = require('../services/observationService');
const encounterService = require('../services/encounterService');
const appointmentService = require('../services/appointmentService');
const procedureService = require('../services/procedureService');
const immunizationService = require('../services/immunizationService');

function getSessionContext(req) {
  return {
    patientId: req.session.patientId,
    accessToken: req.session.accessToken,
  };
}

async function getPatient(req, res, next) {
  try {
    const { patientId, accessToken } = getSessionContext(req);
    const data = await patientService.getPatient(patientId, accessToken);
    res.json({ success: true, data });
  } catch (err) {
    next(err);
  }
}

async function getAllergies(req, res, next) {
  try {
    const { patientId, accessToken } = getSessionContext(req);
    const data = await allergyService.getAllergies(patientId, accessToken);
    res.json({ success: true, count: data.length, data });
  } catch (err) {
    next(err);
  }
}

async function getConditions(req, res, next) {
  try {
    const { patientId, accessToken } = getSessionContext(req);
    const data = await conditionService.getConditions(patientId, accessToken);
    res.json({ success: true, count: data.length, data });
  } catch (err) {
    next(err);
  }
}

async function getMedications(req, res, next) {
  try {
    const { patientId, accessToken } = getSessionContext(req);
    const data = await medicationService.getMedications(patientId, accessToken);
    res.json({ success: true, count: data.length, data });
  } catch (err) {
    next(err);
  }
}

async function getObservations(req, res, next) {
  try {
    const { patientId, accessToken } = getSessionContext(req);
    const data = await observationService.getObservations(patientId, accessToken);
    res.json({ success: true, count: data.length, data });
  } catch (err) {
    next(err);
  }
}

async function getVitals(req, res, next) {
  try {
    const { patientId, accessToken } = getSessionContext(req);
    const data = await observationService.getVitals(patientId, accessToken);
    res.json({ success: true, count: data.length, data });
  } catch (err) {
    next(err);
  }
}

async function getLabs(req, res, next) {
  try {
    const { patientId, accessToken } = getSessionContext(req);
    const data = await observationService.getLabs(patientId, accessToken);
    res.json({ success: true, count: data.length, data });
  } catch (err) {
    next(err);
  }
}

async function getAppointments(req, res, next) {
  try {
    const { patientId, accessToken } = getSessionContext(req);
    const data = await appointmentService.getAppointments(patientId, accessToken);
    res.json({ success: true, count: data.length, data });
  } catch (err) {
    next(err);
  }
}

async function getEncounters(req, res, next) {
  try {
    const { patientId, accessToken } = getSessionContext(req);
    const data = await encounterService.getEncounters(patientId, accessToken);
    res.json({ success: true, count: data.length, data });
  } catch (err) {
    next(err);
  }
}

async function getImmunizations(req, res, next) {
  try {
    const { patientId, accessToken } = getSessionContext(req);
    const data = await immunizationService.getImmunizations(patientId, accessToken);
    res.json({ success: true, count: data.length, data });
  } catch (err) {
    next(err);
  }
}

async function getProcedures(req, res, next) {
  try {
    const { patientId, accessToken } = getSessionContext(req);
    const data = await procedureService.getProcedures(patientId, accessToken);
    res.json({ success: true, count: data.length, data });
  } catch (err) {
    next(err);
  }
}

module.exports = {
  getPatient,
  getAllergies,
  getConditions,
  getMedications,
  getObservations,
  getVitals,
  getLabs,
  getAppointments,
  getEncounters,
  getImmunizations,
  getProcedures,
};
