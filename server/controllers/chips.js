const config = require('../config');
const { users } = require('./auth');

const lastFreeClaim = new Map();
const FREE_CHIPS_COOLDOWN = 60 * 60 * 1000;
const FREE_CHIPS_AMOUNT = 10000;

exports.getFreeChips = async (req, res) => {
  try {
    const userId = req.user.id;
    const user = users.get(userId);

    if (!user) {
      return res.status(404).json({
        success: false,
        error: 'User not found',
      });
    }

    const lastClaim = lastFreeClaim.get(userId);
    if (lastClaim) {
      const timeSinceLast = Date.now() - lastClaim;
      if (timeSinceLast < FREE_CHIPS_COOLDOWN) {
        const remainingTime = Math.ceil((FREE_CHIPS_COOLDOWN - timeSinceLast) / 60000);
        return res.status(429).json({
          success: false,
          error: `Please wait ${remainingTime} minutes before claiming free chips again`,
        });
      }
    }

    user.chipsAmount += FREE_CHIPS_AMOUNT;
    lastFreeClaim.set(userId, Date.now());

    res.status(200).json({
      success: true,
      message: `You received ${FREE_CHIPS_AMOUNT.toLocaleString()} free chips!`,
      chipsAmount: user.chipsAmount,
    });
  } catch (error) {
    console.error('Free chips error:', error);
    res.status(500).json({
      success: false,
      error: 'Server error',
    });
  }
};

exports.getChipsBalance = async (req, res) => {
  try {
    const user = users.get(req.user.id);

    if (!user) {
      return res.status(404).json({
        success: false,
        error: 'User not found',
      });
    }

    res.status(200).json({
      success: true,
      chipsAmount: user.chipsAmount,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: 'Server error',
    });
  }
};
