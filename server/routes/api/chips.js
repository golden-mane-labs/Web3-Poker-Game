const express = require('express');
const router = express.Router();

const { getFreeChips, getChipsBalance } = require('../../controllers/chips');
const { protect } = require('../../middleware/auth');

router.get('/free', protect, getFreeChips);

router.get('/balance', protect, getChipsBalance);

module.exports = router;
