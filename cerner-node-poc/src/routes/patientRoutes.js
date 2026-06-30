'use strict';

const { Router } = require('express');
const requireAuth = require('../middleware/authMiddleware');
const {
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
} = require('../controllers/patientController');

const router = Router();

router.use(requireAuth);

router.get('/', getPatient);
router.get('/allergies', getAllergies);
router.get('/conditions', getConditions);
router.get('/medications', getMedications);
router.get('/observations', getObservations);
router.get('/vitals', getVitals);
router.get('/labs', getLabs);
router.get('/appointments', getAppointments);
router.get('/encounters', getEncounters);
router.get('/immunizations', getImmunizations);
router.get('/procedures', getProcedures);

module.exports = router;
