const Deck = require('./Deck');
const Seat = require('./Seat');
const { SidePot, calculateSidePots } = require('./SidePot');
const Hand = require('pokersolver').Hand;

const GAME_STATES = {
  WAITING: 'waiting',
  PREFLOP: 'preflop',
  FLOP: 'flop',
  TURN: 'turn',
  RIVER: 'river',
  SHOWDOWN: 'showdown',
};

const MAX_SEATS = 6;
const TURN_TIMEOUT = 20000;
const HAND_DELAY = 5000;

class Table {
  constructor(id, name, minBet = 100, maxBuyIn = 50000) {
    this.id = id;
    this.name = name;
    this.minBet = minBet;
    this.bigBlind = minBet * 2;
    this.maxBuyIn = maxBuyIn;
    this.minBuyIn = minBet * 20;
    
    this.seats = [];
    for (let i = 0; i < MAX_SEATS; i++) {
      this.seats.push(new Seat(i));
    }
    
    this.deck = new Deck();
    this.communityCards = [];
    this.pot = 0;
    this.sidePots = [];
    this.gameState = GAME_STATES.WAITING;
    this.currentBet = 0;
    this.minRaise = this.bigBlind;
    
    this.dealerPosition = -1;
    this.smallBlindPosition = -1;
    this.bigBlindPosition = -1;
    this.currentTurn = -1;
    
    this.turnTimer = null;
    this.handTimer = null;
    
    this.lastWinners = [];
    this.handNumber = 0;
    
    this.onUpdate = null;
  }

  setUpdateCallback(callback) {
    this.onUpdate = callback;
  }

  broadcastUpdate() {
    if (this.onUpdate) {
      this.onUpdate(this);
    }
  }

  getNextActivePosition(fromPosition) {
    let pos = (fromPosition + 1) % MAX_SEATS;
    let checked = 0;
    
    while (checked < MAX_SEATS) {
      const seat = this.seats[pos];
      if (seat.canAct()) {
        return pos;
      }
      pos = (pos + 1) % MAX_SEATS;
      checked++;
    }
    
    return -1;
  }

  getActivePlayerCount() {
    return this.seats.filter(s => s.isActive()).length;
  }

  getActingPlayerCount() {
    return this.seats.filter(s => s.canAct()).length;
  }

  getOccupiedSeats() {
    return this.seats.filter(s => !s.isEmpty());
  }

  sitPlayer(player, seatNumber, buyIn) {
    if (seatNumber < 0 || seatNumber >= MAX_SEATS) {
      return false;
    }
    
    const seat = this.seats[seatNumber];
    if (!seat.isEmpty()) {
      return false;
    }
    
    if (buyIn < this.minBuyIn || buyIn > this.maxBuyIn) {
      return false;
    }
    
    if (!player.removeChips(buyIn)) {
      return false;
    }
    
    seat.sitDown(player, buyIn);
    player.currentTableId = this.id;
    
    this.broadcastUpdate();
    
    if (this.gameState === GAME_STATES.WAITING && this.getOccupiedSeats().length >= 2) {
      this.scheduleNewHand();
    }
    
    return true;
  }

  standPlayer(playerId) {
    const seat = this.seats.find(s => s.player && s.player.id === playerId);
    if (!seat) return 0;
    
    if (this.gameState !== GAME_STATES.WAITING && !seat.isFolded) {
      seat.fold();
    }
    
    const chips = seat.standUp();
    
    if (seat.player) {
      seat.player.addChips(chips);
      seat.player.currentTableId = null;
    }
    
    this.broadcastUpdate();
    
    if (this.getOccupiedSeats().length < 2) {
      this.endHand();
    }
    
    return chips;
  }

  scheduleNewHand() {
    if (this.handTimer) {
      clearTimeout(this.handTimer);
    }
    
    this.handTimer = setTimeout(() => {
      this.startHand();
    }, this.handNumber === 0 ? 2000 : HAND_DELAY);
  }

  startHand() {
    const occupiedSeats = this.getOccupiedSeats();
    if (occupiedSeats.length < 2) {
      this.gameState = GAME_STATES.WAITING;
      this.broadcastUpdate();
      return;
    }
    
    this.handNumber++;
    this.lastWinners = [];
    
    this.seats.forEach(seat => seat.reset());
    
    this.communityCards = [];
    this.pot = 0;
    this.sidePots = [];
    this.currentBet = this.bigBlind;
    this.minRaise = this.bigBlind;
    
    this.deck.reset();
    this.deck.shuffle();
    
    this.moveButton();
    
    this.postBlinds();
    
    this.dealHoleCards();
    
    this.gameState = GAME_STATES.PREFLOP;
    
    this.setFirstToAct();
    
    this.broadcastUpdate();
  }

  moveButton() {
    const occupiedSeats = this.getOccupiedSeats();
    
    if (this.dealerPosition === -1) {
      this.dealerPosition = occupiedSeats[0].seatNumber;
    } else {
      let pos = (this.dealerPosition + 1) % MAX_SEATS;
      while (this.seats[pos].isEmpty()) {
        pos = (pos + 1) % MAX_SEATS;
      }
      this.dealerPosition = pos;
    }
    
    if (occupiedSeats.length === 2) {
      this.smallBlindPosition = this.dealerPosition;
      let pos = (this.dealerPosition + 1) % MAX_SEATS;
      while (this.seats[pos].isEmpty()) {
        pos = (pos + 1) % MAX_SEATS;
      }
      this.bigBlindPosition = pos;
    } else {
      let pos = (this.dealerPosition + 1) % MAX_SEATS;
      while (this.seats[pos].isEmpty()) {
        pos = (pos + 1) % MAX_SEATS;
      }
      this.smallBlindPosition = pos;
      
      pos = (pos + 1) % MAX_SEATS;
      while (this.seats[pos].isEmpty()) {
        pos = (pos + 1) % MAX_SEATS;
      }
      this.bigBlindPosition = pos;
    }
  }

  postBlinds() {
    const sbSeat = this.seats[this.smallBlindPosition];
    const bbSeat = this.seats[this.bigBlindPosition];
    
    const sbAmount = sbSeat.postBlind(this.minBet, 'small');
    const bbAmount = bbSeat.postBlind(this.bigBlind, 'big');
    
    this.pot = sbAmount + bbAmount;
  }

  dealHoleCards() {
    for (let round = 0; round < 2; round++) {
      let pos = (this.dealerPosition + 1) % MAX_SEATS;
      for (let i = 0; i < MAX_SEATS; i++) {
        const seat = this.seats[pos];
        if (!seat.isEmpty()) {
          const card = this.deck.draw();
          seat.hand.push(card);
        }
        pos = (pos + 1) % MAX_SEATS;
      }
    }
  }

  setFirstToAct() {
    if (this.gameState === GAME_STATES.PREFLOP) {
      this.currentTurn = this.getNextActivePosition(this.bigBlindPosition);
    } else {
      this.currentTurn = this.getNextActivePosition(this.dealerPosition);
    }
    
    if (this.currentTurn !== -1) {
      this.seats[this.currentTurn].isTurn = true;
      this.startTurnTimer();
    }
  }

  startTurnTimer() {
    if (this.turnTimer) {
      clearTimeout(this.turnTimer);
    }
    
    this.turnTimer = setTimeout(() => {
      if (this.currentTurn !== -1) {
        this.handleAction(this.seats[this.currentTurn].player.id, 'fold');
      }
    }, TURN_TIMEOUT);
  }

  clearTurnTimer() {
    if (this.turnTimer) {
      clearTimeout(this.turnTimer);
      this.turnTimer = null;
    }
  }

  handleAction(playerId, action, amount = 0) {
    const seatIndex = this.seats.findIndex(s => s.player && s.player.id === playerId);
    if (seatIndex === -1) return false;
    
    const seat = this.seats[seatIndex];
    
    if (seatIndex !== this.currentTurn) return false;
    
    this.clearTurnTimer();
    seat.isTurn = false;
    
    const amountToCall = this.currentBet - seat.bet;
    
    switch (action) {
      case 'fold':
        seat.fold();
        break;
        
      case 'check':
        if (amountToCall > 0) return false;
        seat.check();
        break;
        
      case 'call':
        const called = seat.call(this.currentBet);
        this.pot += called;
        break;
        
      case 'raise':
        if (amount <= this.currentBet) return false;
        const raiseAmount = amount - this.currentBet;
        if (raiseAmount < this.minRaise && !seat.isAllIn) return false;
        
        const raised = seat.raise(amount);
        this.pot += raised;
        this.currentBet = amount;
        this.minRaise = raiseAmount;
        break;
        
      default:
        return false;
    }
    
    this.broadcastUpdate();
    
    if (this.checkHandEnd()) {
      return true;
    }
    
    this.advanceAction();
    
    return true;
  }

  checkHandEnd() {
    const activePlayers = this.seats.filter(s => s.isActive());
    
    if (activePlayers.length === 1) {
      this.awardPot(activePlayers);
      return true;
    }
    
    return false;
  }

  advanceAction() {
    const nextPos = this.findNextToAct();
    
    if (nextPos === -1) {
      this.advanceStreet();
    } else {
      this.currentTurn = nextPos;
      this.seats[nextPos].isTurn = true;
      this.startTurnTimer();
      this.broadcastUpdate();
    }
  }

  findNextToAct() {
    let pos = (this.currentTurn + 1) % MAX_SEATS;
    let checked = 0;
    const startPos = this.currentTurn;
    
    while (checked < MAX_SEATS) {
      const seat = this.seats[pos];
      
      if (seat.canAct()) {
        if (seat.bet < this.currentBet || (seat.lastAction === null && this.currentBet === 0)) {
          return pos;
        }
        
        if (pos === startPos && this.gameState !== GAME_STATES.PREFLOP) {
          return -1;
        }
      }
      
      pos = (pos + 1) % MAX_SEATS;
      checked++;
      
      if (pos === this.getFirstToActPosition() && this.allBetsMatched()) {
        return -1;
      }
    }
    
    return -1;
  }

  getFirstToActPosition() {
    if (this.gameState === GAME_STATES.PREFLOP) {
      return this.getNextActivePosition(this.bigBlindPosition);
    }
    return this.getNextActivePosition(this.dealerPosition);
  }

  allBetsMatched() {
    const actingPlayers = this.seats.filter(s => s.canAct());
    return actingPlayers.every(s => s.bet === this.currentBet || s.isAllIn);
  }

  advanceStreet() {
    this.collectBets();
    
    const canActCount = this.getActingPlayerCount();
    
    switch (this.gameState) {
      case GAME_STATES.PREFLOP:
        this.dealFlop();
        this.gameState = GAME_STATES.FLOP;
        break;
        
      case GAME_STATES.FLOP:
        this.dealTurnCard();
        this.gameState = GAME_STATES.TURN;
        break;
        
      case GAME_STATES.TURN:
        this.dealRiverCard();
        this.gameState = GAME_STATES.RIVER;
        break;
        
      case GAME_STATES.RIVER:
        this.showdown();
        return;
    }
    
    this.currentBet = 0;
    this.minRaise = this.bigBlind;
    this.seats.forEach(s => {
      if (!s.isEmpty()) {
        s.lastAction = null;
      }
    });
    
    if (canActCount <= 1) {
      this.broadcastUpdate();
      setTimeout(() => this.advanceStreet(), 1500);
      return;
    }
    
    this.setFirstToAct();
    this.broadcastUpdate();
  }

  collectBets() {
    this.seats.forEach(seat => {
      seat.bet = 0;
    });
  }

  dealFlop() {
    this.deck.draw();
    this.communityCards.push(this.deck.draw());
    this.communityCards.push(this.deck.draw());
    this.communityCards.push(this.deck.draw());
  }

  dealTurnCard() {
    this.deck.draw();
    this.communityCards.push(this.deck.draw());
  }

  dealRiverCard() {
    this.deck.draw();
    this.communityCards.push(this.deck.draw());
  }

  showdown() {
    this.gameState = GAME_STATES.SHOWDOWN;
    this.clearTurnTimer();
    
    this.seats.filter(s => s.isActive()).forEach(s => {
      s.showCards = true;
    });
    
    this.sidePots = calculateSidePots(this.seats);
    
    const activePlayers = this.seats.filter(s => s.isActive());
    this.awardPot(activePlayers);
  }

  awardPot(eligibleSeats) {
    this.clearTurnTimer();
    
    if (eligibleSeats.length === 0) {
      this.endHand();
      return;
    }
    
    if (eligibleSeats.length === 1) {
      const winner = eligibleSeats[0];
      winner.winPot(this.pot);
      this.lastWinners = [{
        playerId: winner.player.id,
        playerName: winner.player.name,
        amount: this.pot,
        hand: null,
      }];
      this.pot = 0;
    } else {
      this.lastWinners = [];
      
      const playerHands = eligibleSeats.map(seat => {
        const allCards = [...seat.hand, ...this.communityCards];
        const hand = Hand.solve(allCards);
        return {
          seat,
          hand,
          playerId: seat.player.id,
          playerName: seat.player.name,
        };
      });
      
      const hands = playerHands.map(p => p.hand);
      const winners = Hand.winners(hands);
      
      const winningPlayers = playerHands.filter(p => winners.includes(p.hand));
      
      const share = Math.floor(this.pot / winningPlayers.length);
      const remainder = this.pot % winningPlayers.length;
      
      winningPlayers.forEach((wp, index) => {
        const amount = share + (index === 0 ? remainder : 0);
        wp.seat.winPot(amount);
        this.lastWinners.push({
          playerId: wp.playerId,
          playerName: wp.playerName,
          amount,
          hand: wp.hand.descr,
        });
      });
      
      this.pot = 0;
    }
    
    this.broadcastUpdate();
    this.endHand();
  }

  endHand() {
    this.clearTurnTimer();
    this.gameState = GAME_STATES.SHOWDOWN;
    
    this.seats.forEach(seat => {
      if (!seat.isEmpty() && seat.stack === 0) {
        const player = seat.player;
        seat.standUp();
        if (player) {
          player.currentTableId = null;
        }
      }
    });
    
    this.broadcastUpdate();
    
    if (this.getOccupiedSeats().length >= 2) {
      this.scheduleNewHand();
    } else {
      this.gameState = GAME_STATES.WAITING;
      this.broadcastUpdate();
    }
  }

  handleRebuy(playerId, amount) {
    const seat = this.seats.find(s => s.player && s.player.id === playerId);
    if (!seat) return false;
    
    if (seat.stack + amount > this.maxBuyIn) {
      amount = this.maxBuyIn - seat.stack;
    }
    
    if (!seat.player.removeChips(amount)) {
      return false;
    }
    
    seat.addChips(amount);
    this.broadcastUpdate();
    return true;
  }

  toJSON(viewingPlayerId = null) {
    return {
      id: this.id,
      name: this.name,
      minBet: this.minBet,
      bigBlind: this.bigBlind,
      maxBuyIn: this.maxBuyIn,
      minBuyIn: this.minBuyIn,
      pot: this.pot,
      communityCards: this.communityCards,
      gameState: this.gameState,
      currentBet: this.currentBet,
      minRaise: this.minRaise,
      dealerPosition: this.dealerPosition,
      smallBlindPosition: this.smallBlindPosition,
      bigBlindPosition: this.bigBlindPosition,
      currentTurn: this.currentTurn,
      handNumber: this.handNumber,
      lastWinners: this.lastWinners,
      seats: this.seats.map(seat => {
        const showCards = 
          seat.showCards || 
          this.gameState === GAME_STATES.SHOWDOWN ||
          (seat.player && seat.player.id === viewingPlayerId);
        return seat.toJSON(showCards);
      }),
      playerCount: this.getOccupiedSeats().length,
    };
  }
}

module.exports = Table;
