const SUITS = ['s', 'h', 'd', 'c'];
const RANKS = ['2', '3', '4', '5', '6', '7', '8', '9', 'T', 'J', 'Q', 'K', 'A'];

class Deck {
  constructor() {
    this.cards = [];
    this.reset();
  }

  reset() {
    this.cards = [];
    for (const suit of SUITS) {
      for (const rank of RANKS) {
        this.cards.push(rank + suit);
      }
    }
  }

  shuffle(times = 7) {
    for (let t = 0; t < times; t++) {
      for (let i = this.cards.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [this.cards[i], this.cards[j]] = [this.cards[j], this.cards[i]];
      }
    }
  }

  draw() {
    if (this.cards.length === 0) {
      throw new Error('No cards left in deck');
    }
    const index = Math.floor(Math.random() * this.cards.length);
    const card = this.cards[index];
    this.cards.splice(index, 1);
    return card;
  }

  drawMultiple(count) {
    const cards = [];
    for (let i = 0; i < count; i++) {
      cards.push(this.draw());
    }
    return cards;
  }

  get remaining() {
    return this.cards.length;
  }

  static toDisplayFormat(card) {
    const rank = card.slice(0, -1);
    const suit = card.slice(-1);
    
    const suitMap = {
      's': { name: 'spades', symbol: '♠', color: 'black' },
      'h': { name: 'hearts', symbol: '♥', color: 'red' },
      'd': { name: 'diamonds', symbol: '♦', color: 'red' },
      'c': { name: 'clubs', symbol: '♣', color: 'black' },
    };

    const rankMap = {
      'T': '10',
      'J': 'J',
      'Q': 'Q',
      'K': 'K',
      'A': 'A',
    };

    return {
      rank: rankMap[rank] || rank,
      suit: suitMap[suit],
      notation: card,
    };
  }
}

module.exports = Deck;
