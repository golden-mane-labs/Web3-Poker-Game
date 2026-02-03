const express = require('express');
const router = express.Router();

const { login, getCurrentUser } = require('../../controllers/auth');
const { protect } = require('../../middleware/auth');

router.post('/', login);

router.get('/', protect, getCurrentUser);

module.exports = router;
