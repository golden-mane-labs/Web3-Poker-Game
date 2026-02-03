class Seat {
  constructor(seatNumber) {
    this.seatNumber = seatNumber;
    this.player = null;
    this.stack = 0;
    this.hand = [];
    this.bet = 0;
    this.isTurn = false;
    this.isFolded = false;
    this.isAllIn = false;
    this.isSittingOut = false;
    this.lastAction = null;
    this.showCards = false;
  }

  sitDown(player, buyIn) {
    this.player = player;
    this.stack = buyIn;
    this.reset();
  }

  standUp() {
    const stack = this.stack;
    this.player = null;
    this.stack = 0;
    this.reset();
    return stack;
  }

  reset() {
    this.hand = [];
    this.bet = 0;
    this.isTurn = false;
    this.isFolded = false;
    this.isAllIn = false;
    this.lastAction = null;
    this.showCards = false;
  }

  receiveCards(cards) {
    this.hand = cards;
  }

  placeBet(amount) {
    const actualBet = Math.min(amount, this.stack);
    this.stack -= actualBet;
    this.bet += actualBet;
    
    if (this.stack === 0) {
      this.isAllIn = true;
    }
    
    return actualBet;
  }

  postBlind(amount, type) {
    const actualAmount = this.placeBet(amount);
    this.lastAction = type === 'small' ? 'Small Blind' : 'Big Blind';
    return actualAmount;
  }

  fold() {
    this.isFolded = true;
    this.isTurn = false;
    this.lastAction = 'Fold';
  }

  check() {
    this.isTurn = false;
    this.lastAction = 'Check';
  }

  call(amountToCall) {
    const needed = amountToCall - this.bet;
    const actualAmount = this.placeBet(needed);
    this.isTurn = false;
    this.lastAction = this.isAllIn ? 'All-In' : 'Call';
    return actualAmount;
  }

  raise(totalAmount) {
    const needed = totalAmount - this.bet;
    const actualAmount = this.placeBet(needed);
    this.isTurn = false;
    this.lastAction = this.isAllIn ? 'All-In' : 'Raise';
    return actualAmount;
  }

  winPot(amount) {
    this.stack += amount;
    this.lastAction = 'Winner';
  }

  isEmpty() {
    return this.player === null;
  }

  isActive() {
    return !this.isEmpty() && !this.isFolded && !this.isSittingOut;
  }

  canAct() {
    return this.isActive() && !this.isAllIn;
  }

  addChips(amount) {
    this.stack += amount;
  }

  toJSON(showHoleCards = false) {
    return {
      seatNumber: this.seatNumber,
      player: this.player ? {
        id: this.player.id,
        name: this.player.name,
      } : null,
      stack: this.stack,
      hand: showHoleCards || this.showCards ? this.hand : this.hand.map(() => 'XX'),
      bet: this.bet,
      isTurn: this.isTurn,
      isFolded: this.isFolded,
      isAllIn: this.isAllIn,
      isSittingOut: this.isSittingOut,
      lastAction: this.lastAction,
      isEmpty: this.isEmpty(),
    };
  }
}

module.exports = Seat;
