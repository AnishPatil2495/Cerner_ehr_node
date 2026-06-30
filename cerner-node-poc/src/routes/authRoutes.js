'use strict';

const { Router } = require('express');
const { login, callback } = require('../controllers/authController');

const router = Router();

router.get('/login', login);
router.get('/callback', callback);

module.exports = router;
