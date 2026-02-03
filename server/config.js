require('dotenv').config({ path: '../.env' });

module.exports = {
  PORT: process.env.PORT || 7777,
  NODE_ENV: process.env.NODE_ENV || 'development',
  JWT_SECRET: process.env.JWT_SECRET || 'goldenmane_secret_key',
  JWT_EXPIRE: process.env.JWT_EXPIRE || '30d',
  MONGO_URI: process.env.MONGO_URI || 'mongodb://localhost:27017/goldenmane_poker',
  INITIAL_CHIPS: parseInt(process.env.INITIAL_CHIPS) || 100000,
};
