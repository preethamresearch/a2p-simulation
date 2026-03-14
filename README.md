# A2P Simulation — Ecommerce Demo UI

Live demo UI for the **A2P Payment Orchestrator**. Amazon-style ecommerce store with Pine Labs Infinity Checkout integration and real-time agent orchestration visualization.

## Setup

```bash
git clone https://github.com/preethamresearch/a2p-simulation.git
cd a2p-simulation
npm install
npm start
# Open http://localhost:4000
```

**Requires the backend running on port 3000:**
```bash
cd ../a2p-orchestrator
npm run dev
```

## Pages

### 1. Shop (Product Listing)
- 6 products with Amazon-style cards (ratings, MRP, discounts, Prime)
- User selection dropdown (Preetham, Rahul, Priya, Amit)
- "A2P Autonomous Checkout" button
- Live agent logs panel

### 2. Checkout
- **Left**: Agent orchestration steps (animated, real-time)
  - Agent discovery, coupon scan, AI strategy, Pine Labs order creation
  - Full audit trail with timestamps
  - AI narration (AWS Bedrock)
- **Right**: Order summary + Pine Labs Infinity Checkout (iframe)
  - Real Pine Labs checkout UI (Card, UPI, NetBanking, Wallet)
  - A2P AI recommendation banner

### 3. Payment Complete
- Confirmation page after Pine Labs payment callback
- Order ID, transaction details, savings summary

## Architecture

```
Browser (port 4000)
  │
  ├── Static files (HTML/CSS/JS)
  └── /api/* → Proxy → Backend (port 3000)
                          │
                          ├── A2P Agents
                          ├── Pine Labs API
                          └── AWS Bedrock
```

All API calls are proxied through the simulation server to avoid CORS issues.

## Related

- **Backend**: [a2p-orchestrator](https://github.com/preethamresearch/a2p-orchestrator)
- **Swagger**: http://localhost:3000/docs

## License

MIT
