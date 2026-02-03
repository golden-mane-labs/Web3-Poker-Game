const Player = require('../pokergame/Player');
const Table = require('../pokergame/Table');
const config = require('../config');

const players = new Map();
const tables = new Map();

const EVENTS = {
  CS_FETCH_LOBBY_INFO: 'CS_FETCH_LOBBY_INFO',
  CS_JOIN_TABLE: 'CS_JOIN_TABLE',
  CS_LEAVE_TABLE: 'CS_LEAVE_TABLE',
  CS_SIT_DOWN: 'CS_SIT_DOWN',
  CS_STAND_UP: 'CS_STAND_UP',
  CS_FOLD: 'CS_FOLD',
  CS_CHECK: 'CS_CHECK',
  CS_CALL: 'CS_CALL',
  CS_RAISE: 'CS_RAISE',
  CS_REBUY: 'CS_REBUY',
  CS_CHAT: 'CS_CHAT',
  CS_DISCONNECT: 'CS_DISCONNECT',
  
  SC_RECEIVE_LOBBY_INFO: 'SC_RECEIVE_LOBBY_INFO',
  SC_TABLE_JOINED: 'SC_TABLE_JOINED',
  SC_TABLE_LEFT: 'SC_TABLE_LEFT',
  SC_TABLE_UPDATED: 'SC_TABLE_UPDATED',
  SC_TABLES_UPDATED: 'SC_TABLES_UPDATED',
  SC_PLAYERS_UPDATED: 'SC_PLAYERS_UPDATED',
  SC_CHAT_MESSAGE: 'SC_CHAT_MESSAGE',
  SC_ERROR: 'SC_ERROR',
};

function initializeTables() {
  const table1 = new Table('table-1', 'Golden Table 1', 100, 50000);
  const table2 = new Table('table-2', 'Golden Table 2', 200, 100000);
  const table3 = new Table('table-3', 'High Stakes', 500, 200000);
  
  tables.set(table1.id, table1);
  tables.set(table2.id, table2);
  tables.set(table3.id, table3);
  
  console.log('🎰 Tables initialized:', tables.size);
}

initializeTables();

function socketHandler(io) {
  tables.forEach(table => {
    table.setUpdateCallback((updatedTable) => {
      broadcastTableUpdate(io, updatedTable);
    });
  });

  io.on('connection', (socket) => {
    console.log(`🔌 Client connected: ${socket.id}`);

    socket.on(EVENTS.CS_FETCH_LOBBY_INFO, (data) => {
      handleFetchLobbyInfo(io, socket, data);
    });

    socket.on(EVENTS.CS_JOIN_TABLE, (data) => {
      handleJoinTable(io, socket, data);
    });

    socket.on(EVENTS.CS_LEAVE_TABLE, (data) => {
      handleLeaveTable(io, socket, data);
    });

    socket.on(EVENTS.CS_SIT_DOWN, (data) => {
      handleSitDown(io, socket, data);
    });

    socket.on(EVENTS.CS_STAND_UP, (data) => {
      handleStandUp(io, socket, data);
    });

    socket.on(EVENTS.CS_FOLD, (data) => {
      handleGameAction(io, socket, 'fold', data);
    });

    socket.on(EVENTS.CS_CHECK, (data) => {
      handleGameAction(io, socket, 'check', data);
    });

    socket.on(EVENTS.CS_CALL, (data) => {
      handleGameAction(io, socket, 'call', data);
    });

    socket.on(EVENTS.CS_RAISE, (data) => {
      handleGameAction(io, socket, 'raise', data);
    });

    socket.on(EVENTS.CS_REBUY, (data) => {
      handleRebuy(io, socket, data);
    });

    socket.on(EVENTS.CS_CHAT, (data) => {
      handleChat(io, socket, data);
    });

    socket.on(EVENTS.CS_DISCONNECT, () => {
      handleDisconnect(io, socket);
    });

    socket.on('disconnect', (reason) => {
      console.log(`🔌 Client disconnected: ${socket.id} - ${reason}`);
      handleDisconnect(io, socket);
    });
  });
}

function handleFetchLobbyInfo(io, socket, data) {
  const { walletAddress, username, gameId } = data || {};
  
  if (!walletAddress) {
    socket.emit(EVENTS.SC_ERROR, { message: 'Wallet address required' });
    return;
  }

  let player = players.get(walletAddress);
  
  if (!player) {
    player = new Player(socket.id, walletAddress, username, config.INITIAL_CHIPS);
    players.set(walletAddress, player);
    console.log(`👤 New player created: ${player.name} (${walletAddress})`);
  } else {
    player.updateSocketId(socket.id);
    console.log(`👤 Player reconnected: ${player.name}`);
  }

  socket.join('lobby');
  if (gameId) {
    socket.join(`game:${gameId}`);
  }

  socket.emit(EVENTS.SC_RECEIVE_LOBBY_INFO, {
    player: player.toJSON(),
    tables: getTablesInfo(),
    players: getPlayersInfo(),
  });

  io.to('lobby').emit(EVENTS.SC_PLAYERS_UPDATED, {
    players: getPlayersInfo(),
  });
}

function handleJoinTable(io, socket, data) {
  const { tableId, playerId, buyIn } = data || {};
  
  const player = players.get(playerId);
  if (!player) {
    socket.emit(EVENTS.SC_ERROR, { message: 'Player not found' });
    return;
  }

  const table = tables.get(tableId);
  if (!table) {
    socket.emit(EVENTS.SC_ERROR, { message: 'Table not found' });
    return;
  }

  const availableSeat = table.seats.findIndex(s => s.isEmpty());
  if (availableSeat === -1) {
    socket.emit(EVENTS.SC_ERROR, { message: 'Table is full' });
    return;
  }

  const actualBuyIn = buyIn || Math.min(player.bankroll, table.maxBuyIn);
  
  if (actualBuyIn < table.minBuyIn) {
    socket.emit(EVENTS.SC_ERROR, { 
      message: `Minimum buy-in is ${table.minBuyIn.toLocaleString()} chips` 
    });
    return;
  }

  if (!table.sitPlayer(player, availableSeat, actualBuyIn)) {
    socket.emit(EVENTS.SC_ERROR, { message: 'Failed to join table' });
    return;
  }

  socket.join(`table:${tableId}`);

  socket.emit(EVENTS.SC_TABLE_JOINED, {
    tableId,
    seatNumber: availableSeat,
    table: table.toJSON(playerId),
  });

  broadcastTableUpdate(io, table);

  io.to('lobby').emit(EVENTS.SC_TABLES_UPDATED, {
    tables: getTablesInfo(),
  });

  console.log(`🪑 ${player.name} joined ${table.name} at seat ${availableSeat}`);
}

function handleLeaveTable(io, socket, data) {
  const { tableId, playerId } = data || {};
  
  const player = players.get(playerId);
  const table = tables.get(tableId);
  
  if (!player || !table) {
    socket.emit(EVENTS.SC_ERROR, { message: 'Invalid request' });
    return;
  }

  const chips = table.standPlayer(playerId);
  
  socket.leave(`table:${tableId}`);

  socket.emit(EVENTS.SC_TABLE_LEFT, {
    tableId,
    chipsReturned: chips,
    bankroll: player.bankroll,
  });

  broadcastTableUpdate(io, table);

  io.to('lobby').emit(EVENTS.SC_TABLES_UPDATED, {
    tables: getTablesInfo(),
  });

  console.log(`🚪 ${player.name} left ${table.name}`);
}

function handleSitDown(io, socket, data) {
  const { tableId, playerId, seatNumber, buyIn } = data || {};
  
  const player = players.get(playerId);
  const table = tables.get(tableId);
  
  if (!player || !table) {
    socket.emit(EVENTS.SC_ERROR, { message: 'Invalid request' });
    return;
  }

  const actualBuyIn = buyIn || Math.min(player.bankroll, table.maxBuyIn);

  if (!table.sitPlayer(player, seatNumber, actualBuyIn)) {
    socket.emit(EVENTS.SC_ERROR, { message: 'Cannot sit at this seat' });
    return;
  }

  socket.join(`table:${tableId}`);

  socket.emit(EVENTS.SC_TABLE_JOINED, {
    tableId,
    seatNumber,
    table: table.toJSON(playerId),
  });

  broadcastTableUpdate(io, table);
}

function handleStandUp(io, socket, data) {
  const { tableId, playerId } = data || {};
  
  const player = players.get(playerId);
  const table = tables.get(tableId);
  
  if (!player || !table) return;

  table.standPlayer(playerId);
  
  socket.emit(EVENTS.SC_TABLE_LEFT, {
    tableId,
    bankroll: player.bankroll,
  });

  broadcastTableUpdate(io, table);
}

function handleGameAction(io, socket, action, data) {
  const { tableId, playerId, amount } = data || {};
  
  const table = tables.get(tableId);
  if (!table) {
    socket.emit(EVENTS.SC_ERROR, { message: 'Table not found' });
    return;
  }

  const success = table.handleAction(playerId, action, amount);
  
  if (!success) {
    socket.emit(EVENTS.SC_ERROR, { message: 'Invalid action' });
  }
}

function handleRebuy(io, socket, data) {
  const { tableId, playerId, amount } = data || {};
  
  const table = tables.get(tableId);
  if (!table) {
    socket.emit(EVENTS.SC_ERROR, { message: 'Table not found' });
    return;
  }

  const success = table.handleRebuy(playerId, amount);
  
  if (!success) {
    socket.emit(EVENTS.SC_ERROR, { message: 'Rebuy failed' });
  }
}

function handleChat(io, socket, data) {
  const { tableId, playerId, message } = data || {};
  
  const player = players.get(playerId);
  if (!player || !message) return;

  const chatMessage = {
    playerId,
    playerName: player.name,
    message: message.substring(0, 200),
    timestamp: new Date().toISOString(),
  };

  if (tableId) {
    io.to(`table:${tableId}`).emit(EVENTS.SC_CHAT_MESSAGE, chatMessage);
  } else {
    io.to('lobby').emit(EVENTS.SC_CHAT_MESSAGE, chatMessage);
  }
}

function handleDisconnect(io, socket) {
  let disconnectedPlayer = null;
  
  for (const [id, player] of players) {
    if (player.socketId === socket.id) {
      disconnectedPlayer = player;
      break;
    }
  }

  if (!disconnectedPlayer) return;

  disconnectedPlayer.disconnect();

  if (disconnectedPlayer.currentTableId) {
    const table = tables.get(disconnectedPlayer.currentTableId);
    if (table) {
      setTimeout(() => {
        if (!disconnectedPlayer.isConnected) {
          table.standPlayer(disconnectedPlayer.id);
          broadcastTableUpdate(io, table);
          
          io.to('lobby').emit(EVENTS.SC_TABLES_UPDATED, {
            tables: getTablesInfo(),
          });
        }
      }, 30000);
    }
  }

  io.to('lobby').emit(EVENTS.SC_PLAYERS_UPDATED, {
    players: getPlayersInfo(),
  });
}

function broadcastTableUpdate(io, table) {
  const occupiedSeats = table.getOccupiedSeats();
  
  occupiedSeats.forEach(seat => {
    if (seat.player && seat.player.socketId) {
      const playerSocket = io.sockets.sockets.get(seat.player.socketId);
      if (playerSocket) {
        playerSocket.emit(EVENTS.SC_TABLE_UPDATED, {
          table: table.toJSON(seat.player.id),
        });
      }
    }
  });

  io.to(`table:${table.id}`).emit(EVENTS.SC_TABLE_UPDATED, {
    table: table.toJSON(),
  });
}

function getTablesInfo() {
  const info = [];
  tables.forEach(table => {
    info.push({
      id: table.id,
      name: table.name,
      minBet: table.minBet,
      bigBlind: table.bigBlind,
      maxBuyIn: table.maxBuyIn,
      minBuyIn: table.minBuyIn,
      playerCount: table.getOccupiedSeats().length,
      maxPlayers: 6,
      gameState: table.gameState,
    });
  });
  return info;
}

function getPlayersInfo() {
  const info = [];
  players.forEach(player => {
    if (player.isConnected) {
      info.push(player.toJSON());
    }
  });
  return info;
}

module.exports = socketHandler;
