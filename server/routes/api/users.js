const express = require('express');
const router = express.Router();

const { registerUser, getUsers } = require('../../controllers/users');
const { protect } = require('../../middleware/auth');

router.post('/', registerUser);

router.get('/', protect, getUsers);

module.exports = router;
