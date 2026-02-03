const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const config = require('../config');

const users = new Map();

exports.login = async (req, res) => {
  try {
    const { email, password, walletAddress } = req.body;

    if (walletAddress) {
      let user = users.get(walletAddress);
      
      if (!user) {
        user = {
          id: walletAddress,
          name: `Player_${walletAddress.slice(-6)}`,
          walletAddress,
          chipsAmount: config.INITIAL_CHIPS,
          createdAt: new Date(),
        };
        users.set(walletAddress, user);
      }

      const token = generateToken(user.id);
      
      return res.status(200).json({
        success: true,
        token,
        user: {
          id: user.id,
          name: user.name,
          walletAddress: user.walletAddress,
          chipsAmount: user.chipsAmount,
        },
      });
    }

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        error: 'Please provide email and password',
      });
    }

    const user = Array.from(users.values()).find(u => u.email === email);
    
    if (!user) {
      return res.status(401).json({
        success: false,
        error: 'Invalid credentials',
      });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    
    if (!isMatch) {
      return res.status(401).json({
        success: false,
        error: 'Invalid credentials',
      });
    }

    const token = generateToken(user.id);

    res.status(200).json({
      success: true,
      token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        chipsAmount: user.chipsAmount,
      },
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({
      success: false,
      error: 'Server error',
    });
  }
};

exports.getCurrentUser = async (req, res) => {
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
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        walletAddress: user.walletAddress,
        chipsAmount: user.chipsAmount,
      },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: 'Server error',
    });
  }
};

function generateToken(id) {
  return jwt.sign({ id }, config.JWT_SECRET, {
    expiresIn: config.JWT_EXPIRE,
  });
}

exports.users = users;
