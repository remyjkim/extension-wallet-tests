# WXT Wallet Extension - CDP Embedded Wallets Setup

## Successfully Migrated from AppKit to Coinbase CDP Embedded Wallets! 🎉

This extension now uses Coinbase CDP Embedded Wallets instead of AppKit/WalletConnect. This solves the browser extension isolation issue and provides a better user experience.

## What Changed

### Removed:
- ❌ AppKit/Reown packages
- ❌ Wagmi (old wallet detection)
- ❌ Viem (replaced by CDP)

### Added:
- ✅ `@coinbase/cdp-react` - CDP React provider
- ✅ `@coinbase/cdp-core` - Core CDP functionality
- ✅ `@coinbase/cdp-hooks` - React hooks for wallet operations

## Setup Instructions

### 1. Get Your CDP Project ID

1. Go to [CDP Portal](https://portal.cdp.coinbase.com)
2. Create a free account (if you don't have one)
3. Create a new project
4. Copy your Project ID

### 2. Configure CDP Project

1. In CDP Portal, go to **Products** → **Embedded Wallets** → **Domains**
2. Click **Add domain**
3. Add your extension ID as an allowed domain:
   - Run `pnpm dev` first to get your extension ID
   - Go to `chrome://extensions` in Chrome
   - Enable "Developer mode" (top right)
   - Find your extension and copy the ID (format: `abcdefghijklmnopqrstuvwxyz`)
   - Add as: `chrome-extension://[YOUR-EXTENSION-ID]`
4. Save the domain configuration

### 3. Add Project ID to Config

1. Open `lib/config.ts`
2. Replace `YOUR_CDP_PROJECT_ID` with your actual project ID from step 1

```typescript
export const cdpConfig = {
  projectId: 'your-actual-project-id-here', // ← Replace this
  ethereum: {
    createOnLogin: 'eoa' as const
  },
  appName: 'WXT Wallet Extension'
}
```

### 4. Run the Extension

```bash
pnpm dev
```

This will:
- Start the development server
- Open Chrome with your extension loaded
- Enable hot reloading for development

### 5. Test the Flow

1. **Open Side Panel**: Click the extension icon in Chrome toolbar
2. **Sign In**: 
   - Click the "Sign In" button
   - Enter your email
   - Check your email for the OTP code
   - Enter the OTP code
3. **View Wallet**: Once signed in, you'll see your wallet address
4. **Get Test ETH**:
   - Go to [CDP Faucet](https://portal.cdp.coinbase.com/products/faucet)
   - Enter your wallet address
   - Get free Base Sepolia testnet ETH
5. **Send Transaction**:
   - Enter a recipient address (can use your own address to test)
   - Enter amount (e.g., `0.001`)
   - Click "Send Transaction" button
   - Confirm in the popup

## Architecture

```
Extension Side Panel
      ↓
CDPReactProvider (creates embedded wallet)
      ↓
AuthComponent (email + OTP authentication)
      ↓
User authenticated → Wallet created automatically
      ↓
TransactionForm (send EVM transactions on Base Sepolia)
```

## Key Features

✅ **Email Authentication**: No seed phrases, users sign in with email  
✅ **Embedded Wallet**: Wallet lives in your extension (self-custodial)  
✅ **Extension-Friendly**: No external wallet detection needed  
✅ **Base Sepolia**: Free testnet for development  
✅ **EVM Compatible**: Works with Ethereum, Base, and other EVM chains

## Network

- **Current Network**: Base Sepolia (testnet)
- **Chain ID**: 84532
- **Faucet**: https://portal.cdp.coinbase.com/products/faucet

## Troubleshooting

### "Invalid domain" error
- Make sure you added your extension ID to CDP Portal domains
- Format should be: `chrome-extension://[extension-id]`
- Domain allowlist updates take effect immediately

### "Project ID not found"
- Double-check your project ID in `lib/config.ts`
- Make sure you copied it correctly from CDP Portal

### No wallet address showing
- Make sure you're signed in
- Check browser console for errors
- Wallet creation may take a few seconds after sign-in

## Build for Production

```bash
# Build the extension
pnpm build

# Create distribution ZIP
pnpm zip
```

## Resources

- [CDP Portal](https://portal.cdp.coinbase.com)
- [CDP Documentation](https://docs.cdp.coinbase.com/embedded-wallets/quickstart)
- [WXT Documentation](https://wxt.dev)
- [Base Sepolia Faucet](https://portal.cdp.coinbase.com/products/faucet)
