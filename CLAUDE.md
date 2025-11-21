# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

This is a monorepo exploring wallet integration approaches for browser extensions. It contains:

1. **Extension** (`frontend_v1/extension/`) - WXT-based Chrome extension with side panel UI
2. **Web App** (`frontend_v1/web/`) - Vite + React web app for testing auth flows

Both projects test multiple wallet integration methods:
- **CDP (Coinbase Developer Platform)** - Embedded wallets with email auth
- **Thirdweb** - Web3 wallet infrastructure
- **Dynamic** - Smart wallet authentication
- **Privy** - Embedded wallet authentication
- **Reown (formerly WalletConnect)** - Multi-wallet connection protocol

## Development Commands

### Extension (frontend_v1/extension/)
```bash
pnpm dev              # Start extension dev server (Chrome)
pnpm dev:firefox      # Start extension dev server (Firefox)
pnpm build            # Build production extension
pnpm build:firefox    # Build for Firefox
pnpm zip              # Create distribution ZIP
pnpm compile          # Type check without emitting files
```

### Web App (frontend_v1/web/)
```bash
pnpm dev              # Start Vite dev server (http://localhost:3000)
pnpm build            # Type check and build for production
pnpm lint             # Run ESLint
pnpm preview          # Preview production build
```

## Architecture

### Extension Architecture

The extension uses **WXT framework** (https://wxt.dev) which provides:
- Modern Chrome extension APIs with type safety
- Hot module reloading for development
- Auto-reload on manifest changes
- React integration via `@wxt-dev/module-react`

**Key Components:**
- `entrypoints/background.ts` - Service worker handling auth flows, tab management, and message passing between components
- `entrypoints/sidepanel/` - Main UI (React) with tabbed interface for testing different wallet providers
- `entrypoints/offscreen/` - Hidden document for auth flows requiring full DOM (Dynamic Labs)
- `entrypoints/auth.html` - Dedicated auth page for OAuth flows
- `lib/config.ts` - CDP configuration (uses `VITE_CDP_PROJECT_ID` env var)
- `lib/*-config.ts` - Provider-specific configs (Dynamic, Privy, Reown, Thirdweb)

**Extension Permissions:**
- `cookies` - Share auth state with web app
- `storage` - Persist wallet/auth data
- `tabs` - Manage auth flow windows
- `identity` - OAuth flows

**Communication Pattern:**
```
Side Panel UI → Background Script → Offscreen Document
      ↓                ↓                    ↓
  User Actions    Message Router      Auth Providers
```

### Web App Architecture

Simple Vite + React app for testing auth flows in a normal browser context (not extension isolated).

**Key Files:**
- `src/App.tsx` - Root component with tab navigation
- `src/components/AuthComponent.tsx` - Privy auth implementation
- `src/components/DynamicAuthComponent.tsx` - Dynamic auth implementation
- `src/lib/privy-config.ts` - Privy configuration
- `src/lib/dynamic-config.ts` - Dynamic configuration

## Environment Variables

Both projects share the same `.env` file structure with `VITE_` prefix:

```bash
VITE_CDP_PROJECT_ID           # Coinbase CDP project ID
VITE_DYNAMIC_ENVIRONMENT_ID   # Dynamic environment ID
VITE_PRIVY_APP_ID            # Privy application ID
VITE_THIRDWEB_CLIENT_ID      # Thirdweb client ID
VITE_REOWN_PROJECT_ID        # Reown (WalletConnect) project ID
```

**Important:** The extension reads from `frontend_v1/extension/.env` and the web app from root `.env` (currently they're duplicates).

## Provider Setup Requirements

### CDP (Primary Integration)
1. Get project ID from https://portal.cdp.coinbase.com
2. Add extension ID to allowed domains in CDP Portal → Products → Embedded Wallets → Domains
3. Format: `chrome-extension://[extension-id]`
4. Update `VITE_CDP_PROJECT_ID` in `.env`

### Dynamic
1. Get environment ID from Dynamic dashboard
2. Configure allowed origins for extension
3. Requires offscreen document due to iframe restrictions

### Privy
1. Get app ID from Privy dashboard
2. Configure allowed domains (localhost:3000 for dev)
3. Uses cookie-based auth sharing between web app and extension

## Extension-Specific Challenges

**Browser Extension Isolation:**
Many wallet SDKs assume normal browser context. Extensions face:
- Content Security Policy restrictions
- No `window.ethereum` injection in extension pages
- Cross-origin restrictions for iframes
- Limited cookie access

**Solutions Used:**
- CDP: Works natively in extensions (no external wallet needed)
- Dynamic: Uses offscreen document for full DOM access
- Privy: Cookie-based auth sharing via web app flow
- Reown/WalletConnect: Requires special CSP and connection handling

## Content Security Policy

The extension has extensive CSP configuration in `wxt.config.ts` to allow:
- WebAssembly for cryptographic operations (`'wasm-unsafe-eval'`)
- Connections to various wallet provider APIs
- Frames from auth providers (Privy, Dynamic)
- WebSocket connections for WalletConnect relay

## Testing Networks

Primary network: **Base Sepolia** (testnet)
- Chain ID: 84532
- Free testnet ETH from https://portal.cdp.coinbase.com/products/faucet

## Common Workflows

### Testing a new wallet provider in extension:
1. Add SDK dependencies to `frontend_v1/extension/package.json`
2. Create config in `frontend_v1/extension/lib/[provider]-config.ts`
3. Add tab component in `entrypoints/sidepanel/components/[Provider]Tab.tsx`
4. Update CSP in `wxt.config.ts` if provider needs external connections
5. Wire up in `entrypoints/sidepanel/App.tsx`

### Debugging extension auth flows:
1. Check `chrome://extensions` for extension ID
2. Inspect background service worker: click "service worker" link in extension details
3. Inspect side panel: Right-click side panel → Inspect
4. Check message passing: Look for `console.log` statements in background.ts
5. Verify CSP: Check console for blocked resource errors

### Adding environment variables:
1. Add to `.env` files (root and `frontend_v1/extension/.env`)
2. Access in code via `import.meta.env.VITE_[NAME]`
3. TypeScript types are auto-generated by Vite

## Project Dependencies

**Shared:**
- React 18+ (extension) / React 19 (web)
- TypeScript 5.9+
- TanStack Query (React Query) for async state
- wagmi + viem for Ethereum interactions

**Extension-specific:**
- WXT framework for extension development
- Multiple wallet SDKs (CDP, Dynamic, Privy, Thirdweb, Reown)

**Build Tools:**
- pnpm for package management
- WXT's built-in bundler (extension)
- Vite (web app)

## Important Notes

- **No tests currently exist** - Manual testing only
- **Development uses pnpm** - Don't use npm or yarn
- **Hot reload works** but sometimes requires manual extension reload for manifest changes
- **Background script logs** are in service worker console, not page console
- **Provider configs contain API keys** - These are example/test keys committed to repo (not production)
