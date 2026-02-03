class Player {
  constructor(socketId, playerId, name, chips = 100000) {
    this.socketId = socketId;
    this.id = playerId;
    this.name = name || `Player_${playerId.slice(-6)}`;
    this.bankroll = chips;
    this.currentTableId = null;
    this.isConnected = true;
    this.joinedAt = new Date();
  }

  addChips(amount) {
    this.bankroll += amount;
  }

  removeChips(amount) {
    if (amount > this.bankroll) {
      return false;
    }
    this.bankroll -= amount;
    return true;
  }

  updateSocketId(socketId) {
    this.socketId = socketId;
    this.isConnected = true;
  }

  disconnect() {
    this.isConnected = false;
  }

  toJSON() {
    return {
      id: this.id,
      name: this.name,
      bankroll: this.bankroll,
      currentTableId: this.currentTableId,
      isConnected: this.isConnected,
    };
  }
}

module.exports = Player;
