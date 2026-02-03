class SidePot {
  constructor() {
    this.amount = 0;
    this.eligiblePlayers = [];
    this.maxBet = Infinity;
  }

  addChips(amount) {
    this.amount += amount;
  }

  addPlayer(playerId) {
    if (!this.eligiblePlayers.includes(playerId)) {
      this.eligiblePlayers.push(playerId);
    }
  }

  removePlayer(playerId) {
    const index = this.eligiblePlayers.indexOf(playerId);
    if (index > -1) {
      this.eligiblePlayers.splice(index, 1);
    }
  }

  isEligible(playerId) {
    return this.eligiblePlayers.includes(playerId);
  }

  toJSON() {
    return {
      amount: this.amount,
      eligiblePlayers: this.eligiblePlayers,
    };
  }
}

function calculateSidePots(seats) {
  const pots = [];
  const activePlayers = seats.filter(s => !s.isEmpty() && !s.isFolded);
  
  if (activePlayers.length === 0) return pots;

  const sortedByBet = [...activePlayers].sort((a, b) => a.bet - b.bet);
  
  let previousLevel = 0;
  
  for (const seat of sortedByBet) {
    if (seat.bet > previousLevel) {
      const pot = new SidePot();
      pot.maxBet = seat.bet;
      
      const levelAmount = seat.bet - previousLevel;
      
      for (const player of activePlayers) {
        if (player.bet >= seat.bet) {
          pot.addChips(levelAmount);
          pot.addPlayer(player.player.id);
        } else if (player.bet > previousLevel) {
          pot.addChips(player.bet - previousLevel);
          pot.addPlayer(player.player.id);
        }
      }
      
      const foldedPlayers = seats.filter(s => !s.isEmpty() && s.isFolded);
      for (const folded of foldedPlayers) {
        if (folded.bet > previousLevel) {
          const contribution = Math.min(folded.bet, seat.bet) - previousLevel;
          pot.addChips(contribution);
        }
      }
      
      if (pot.amount > 0) {
        pots.push(pot);
      }
      
      previousLevel = seat.bet;
    }
  }
  
  if (pots.length === 1 || pots.every(p => p.eligiblePlayers.length === activePlayers.length)) {
    const mainPot = new SidePot();
    mainPot.amount = pots.reduce((sum, p) => sum + p.amount, 0);
    mainPot.eligiblePlayers = activePlayers.map(s => s.player.id);
    return [mainPot];
  }
  
  return pots;
}

module.exports = { SidePot, calculateSidePots };
