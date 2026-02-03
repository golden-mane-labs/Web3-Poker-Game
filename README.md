# GoldenMane Poker

<div align="center">

🦁 **GoldenManeLabs** presents

# GOLDENMANE POKER

*A Web3 Real-Time Multiplayer Texas Hold'em Experience*

[![Web3](https://img.shields.io/badge/Web3-Enabled-627eea)](https://ethereum.org)
[![MetaMask](https://img.shields.io/badge/MetaMask-Compatible-f5841f)](https://metamask.io)

</div>

---

## Overview

GoldenMane Poker is a luxurious, Web3-enabled, real-time multiplayer Texas Hold'em poker game built with modern web technologies. Connect your MetaMask wallet to authenticate and play. Featuring a stunning gold and dark theme, smooth animations, and responsive design.

## Features

- **Web3 Authentication** - Connect with MetaMask, Coinbase Wallet, or any Web3 wallet
- **Signature-Based Login** - Prove wallet ownership with cryptographic signatures
- **Real-Time Multiplayer** - Play with friends using WebSocket technology
- **Texas Hold'em** - Classic poker rules with blinds, betting rounds, and showdown
- **Multiple Tables** - Choose from different stake levels
- **Multi-Chain Support** - Ethereum, Polygon, BSC, Arbitrum, Optimism, Base
- **Beautiful UI** - Luxurious gold theme with smooth animations
- **Responsive Design** - Play on desktop or mobile (landscape)
- **Auto-Actions** - Turn timer with auto-fold
- **Side Pots** - Full support for all-in scenarios

## Tech Stack

### Frontend
- React 18
- React Router 6
- Styled Components
- Socket.io Client
- SASS
- **ethers.js 6** - Web3 integration
- **MetaMask/Web3 Wallets** - Wallet connection

### Backend
- Node.js / Express
- Socket.io
- Poker Solver (hand evaluation)
- JWT Authentication

## Web3 Features

### Supported Wallets
- MetaMask
- Coinbase Wallet
- Trust Wallet
- Any WalletConnect compatible wallet

### Supported Networks
- Ethereum Mainnet
- Polygon (MATIC)
- BNB Smart Chain
- Arbitrum One
- Optimism
- Base
- Testnets (Goerli, Sepolia, Mumbai)

### Authentication Flow
1. User clicks "Connect MetaMask"
2. Wallet prompts for connection approval
3. User signs a message to prove wallet ownership
4. Server verifies signature and creates session
5. User can now play with their wallet as their identity

## Getting Started

### Prerequisites

- Node.js 18+ 
- npm or yarn

### Installation

1. **Clone the repository**
```bash
git clone https://github.com/goldenmane/goldenmane-poker.git
cd goldenmane-poker
```

2. **Install frontend dependencies**
```bash
npm install
```

3. **Install server dependencies**
```bash
cd server
npm install
cd ..
```

4. **Configure environment** (optional)
```bash
# Edit .env file
PORT=7777
INITIAL_CHIPS=100000
```

### Running the Application

**Development Mode (runs both frontend and server):**
```bash
npm run dev
```

**Or run separately:**

Terminal 1 - Server:
```bash
npm run server
```

Terminal 2 - Frontend:
```bash
npm start
```

The app will be available at:
- Frontend: http://localhost:3000
- Server: http://localhost:7777

**Note:** Make sure you have MetaMask or another Web3 wallet installed in your browser.

## Project Structure

```
goldenmane-poker/
├── public/                 # Static assets
├── server/                 # Backend server
│   ├── config.js          # Server configuration
│   ├── server.js          # Express app entry
│   ├── controllers/       # API controllers
│   ├── middleware/        # Express middleware
│   ├── routes/            # API routes
│   ├── socket/            # Socket.io handlers
│   └── pokergame/         # Poker game logic
│       ├── Deck.js        # Card deck
│       ├── Player.js      # Player model
│       ├── Seat.js        # Table seat
│       ├── SidePot.js     # Side pot calculator
│       └── Table.js       # Main game controller
├── src/                    # Frontend React app
│   ├── components/        # React components
│   │   └── game/          # Game-specific components
│   ├── context/           # React Context providers
│   ├── pages/             # Page components
│   └── styles/            # Theme and styles
├── .env                    # Environment variables
└── package.json           # Project dependencies
```

## Game Rules

### Texas Hold'em Basics

1. Each player receives 2 private hole cards
2. 5 community cards are dealt face-up in stages:
   - **Flop**: 3 cards
   - **Turn**: 1 card
   - **River**: 1 card
3. Players make the best 5-card hand using any combination
4. Betting rounds after each stage
5. Best hand wins the pot (or last player remaining)

### Betting

- **Small Blind**: Posted by player left of dealer
- **Big Blind**: Posted by player left of small blind (2x small blind)
- **Actions**: Fold, Check, Call, Raise

### Hand Rankings (highest to lowest)

1. Royal Flush
2. Straight Flush
3. Four of a Kind
4. Full House
5. Flush
6. Straight
7. Three of a Kind
8. Two Pair
9. One Pair
10. High Card

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api` | API info |
| POST | `/api/auth` | Login |
| GET | `/api/auth` | Get current user |
| POST | `/api/users` | Register user |
| GET | `/api/chips/free` | Claim free chips |

## Socket Events

### Client → Server
- `CS_FETCH_LOBBY_INFO` - Get lobby data
- `CS_JOIN_TABLE` - Join a table
- `CS_LEAVE_TABLE` - Leave table
- `CS_FOLD` / `CS_CHECK` / `CS_CALL` / `CS_RAISE` - Game actions

### Server → Client
- `SC_RECEIVE_LOBBY_INFO` - Lobby data
- `SC_TABLE_UPDATED` - Table state update
- `SC_TABLE_JOINED` - Join confirmation
- `SC_ERROR` - Error message

## Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## License

MIT License - see LICENSE file for details.

---

## Future Enhancements

- On-chain chip tokens (ERC-20)
- NFT player avatars
- Tournament smart contracts
- Prize pool distribution
- Leaderboard with on-chain verification

## Contact

For support or inquiries, reach out to us at **admin@goldenmanelabs.com**

---

<div align="center">

Made with 💛 by **GoldenManeLabs**

</div>
