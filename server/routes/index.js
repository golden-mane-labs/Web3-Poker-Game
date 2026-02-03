const express = require('express');
const router = express.Router();

const authRoutes = require('./api/auth');
const userRoutes = require('./api/users');
const chipsRoutes = require('./api/chips');

router.use('/auth', authRoutes);
router.use('/users', userRoutes);
router.use('/chips', chipsRoutes);

router.get('/', (req, res) => {
  res.json({
    name: 'GoldenMane Poker API',
    version: '1.0.0',
    team: 'GoldenManeLabs',
    endpoints: {
      auth: '/api/auth',
      users: '/api/users',
      chips: '/api/chips',
    },
  });
});

module.exports = router;
