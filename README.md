# WXT Wallet Integration

Browser extension and web app for testing various wallet integration approaches.

## Quick Start

### Prerequisites

- Node.js 18+
- pnpm (`npm install -g pnpm`)

### Environment Setup

1. Copy `.env.example` to `.env` (if it exists) or create `.env` with:

```bash
VITE_CDP_PROJECT_ID=your-cdp-project-id
VITE_DYNAMIC_ENVIRONMENT_ID=your-dynamic-environment-id
VITE_PRIVY_APP_ID=your-privy-app-id
VITE_THIRDWEB_CLIENT_ID=your-thirdweb-client-id
VITE_REOWN_PROJECT_ID=your-reown-project-id
```

2. Copy the same `.env` to `frontend_v1/extension/.env`

### Running the Extension

```bash
cd frontend_v1/extension
pnpm install
pnpm dev
```

This will:
- Start the WXT dev server
- Open Chrome with the extension loaded
- Enable hot reloading

**Testing the extension:**
1. Click the extension icon in Chrome toolbar to open the side panel
2. Use the tabs to test different wallet providers (CDP, Thirdweb, Dynamic, Privy, Reown)

**For Firefox:**
```bash
pnpm dev:firefox
```

### Running the Web App

```bash
cd frontend_v1/web
pnpm install
pnpm dev
```

The web app will be available at `http://localhost:5173`

## Building for Production

### Extension

```bash
cd frontend_v1/extension
pnpm build          # Chrome
pnpm build:firefox  # Firefox
pnpm zip            # Create distribution ZIP
```

### Web App

```bash
cd frontend_v1/web
pnpm build
pnpm preview  # Preview production build
```

## Project Structure

```
wxt-wallet-integration/
├── frontend_v1/
│   ├── extension/          # WXT browser extension
│   │   ├── entrypoints/    # Extension pages (background, sidepanel, etc.)
│   │   ├── lib/            # Provider configurations
│   │   └── hooks/          # React hooks
│   └── web/                # Vite web app
│       ├── src/
│       │   ├── components/ # Auth components
│       │   └── lib/        # Provider configurations
│       └── public/
└── .env                    # Shared environment variables
```

## Wallet Providers

This project tests multiple wallet integration approaches:

- **CDP (Coinbase Developer Platform)** - Embedded wallets with email authentication
- **Thirdweb** - Web3 wallet infrastructure
- **Dynamic** - Smart wallet authentication
- **Privy** - Embedded wallet authentication
- **Reown (WalletConnect)** - Multi-wallet connection protocol

## Troubleshooting

### Extension not loading
- Check that you're using Chrome or Firefox
- Verify the extension is enabled in `chrome://extensions`
- Try reloading the extension

### Authentication errors
- Verify your provider API keys in `.env`
- Check that URLs in `wxt.config.ts` match your provider settings
- For CDP: Ensure your extension ID is added to allowed domains in CDP Portal

### Hot reload not working
- WXT auto-reloads most changes
- For manifest changes, manually reload the extension in `chrome://extensions`

## Documentation

- Extension setup: `frontend_v1/extension/README_SETUP.md`
- WXT framework: https://wxt.dev
- CDP docs: https://docs.cdp.coinbase.com
