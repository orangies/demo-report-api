const express = require('express');
const router = express.Router();
const { postReport } = require('../controllers/reportController');

router.post('/report', postReport);

module.exports = router;
