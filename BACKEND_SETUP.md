# AgriChain Backend Setup

## Start the backend (run these in C:/Users/irfan/agri-chain)

```bash
# 1. Install dependencies (first time only)
cd C:/Users/irfan/agri-chain
npm install

# 2. Start Hardhat local blockchain node (keep this terminal open)
npx hardhat node

# 3. In a new terminal — deploy the smart contract
npx hardhat run scripts/deploy.js --network localhost

# 4. In a new terminal — start the API server
node api/server.js
# Server runs at http://localhost:3000
```

## Verify it's working

Open http://localhost:3000/health — should return:
```json
{ "status": "ok", "contractAddress": "0x...", "connected": true }
```

## Then open the frontend

Open index.html in a browser (or use `npx http-server` in C:/BlockChain).

The frontend auto-detects the backend:
- Dashboard loads real products from the blockchain
- Register page writes new users on-chain when a wallet is connected
- Product detail page shows live transaction history
- Falls back to static demo data if backend is offline
