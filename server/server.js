const express = require('express');
const http = require('http');
const socketio = require('socket.io');
const path = require('path');
const cors = require('cors');
const helmet = require('helmet');
const hpp = require('hpp');
const rateLimit = require('express-rate-limit');
const cookieParser = require('cookie-parser');

const config = require('./config');
const socketHandler = require('./socket');
const routes = require('./routes');

const app = express();

const server = http.createServer(app);

const io = socketio(server, {
  cors: {
    origin: '*',
    methods: ['GET', 'POST'],
  },
  pingTimeout: 60000,
  pingInterval: 25000,
});

app.use(helmet({
  contentSecurityPolicy: false,
}));

const limiter = rateLimit({
  windowMs: 10 * 60 * 1000,
  max: 100,
  message: 'Too many requests from this IP, please try again later.',
});
app.use('/api', limiter);

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use(cookieParser());

app.use(cors({
  origin: true,
  credentials: true,
}));

app.use(hpp());

app.use('/api', routes);

if (config.NODE_ENV === 'production') {
  app.use(express.static(path.join(__dirname, '../build')));
  
  app.get('*', (req, res) => {
    res.sendFile(path.resolve(__dirname, '../build', 'index.html'));
  });
}

app.get('/health', (req, res) => {
  res.status(200).json({ status: 'ok', timestamp: new Date().toISOString() });
});

socketHandler(io);

server.listen(config.PORT, () => {
  console.log(`
  ╔═══════════════════════════════════════════════════════════════╗
  ║                                                               ║
  ║     🦁 GOLDENMANE POKER SERVER 🦁                             ║
  ║                                                               ║
  ║     Mode: ${config.NODE_ENV.padEnd(15)}                          ║
  ║     Port: ${String(config.PORT).padEnd(15)}                          ║
  ║     Initial Chips: ${String(config.INITIAL_CHIPS).padEnd(15)}            ║
  ║                                                               ║
  ║     GoldenManeLabs - Real-Time Texas Hold'em                  ║
  ║                                                               ║
  ╚═══════════════════════════════════════════════════════════════╝
  `);
});

process.on('unhandledRejection', (err, promise) => {
  console.error(`Unhandled Rejection: ${err.message}`);
});

module.exports = { app, server, io };
