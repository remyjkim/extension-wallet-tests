import { defineConfig } from 'wxt';

// See https://wxt.dev/api/config.html
export default defineConfig({
  modules: ['@wxt-dev/module-react'],
  manifest: {
    permissions: [
      'cookies',
      'storage',
      'tabs',
      'identity',
    ],
    host_permissions: [
      'http://localhost:3000/*',
      'http://localhost:3001/*',
      'http://localhost:3002/*',
      'https://app.dynamicauth.com/*',
      'https://*.dynamic.xyz/*',
      'https://auth.privy.io/*',
      'https://accounts.google.com/*',
    ],
    web_accessible_resources: [
      {
        resources: ['auth.html'],
        matches: ['<all_urls>'],
      },
    ],
    content_security_policy: {
      extension_pages: "script-src 'self' 'wasm-unsafe-eval'; object-src 'self'; frame-ancestors 'none'; frame-src http://localhost:3000 http://localhost:3001 http://localhost:3002 https://auth.privy.io https://*.rpc.privy.systems; connect-src 'self' https://app.dynamicauth.com https://*.dynamic.xyz https://dynamic-static-assets.com https://auth.privy.io https://*.rpc.privy.systems https://embedded-wallet.thirdweb.com https://*.rpc.thirdweb.com https://social.thirdweb.com https://c.thirdweb.com https://bridge.thirdweb.com https://api.web3modal.org https://*.reown.com https://pulse.walletconnect.org wss://relay.walletconnect.org wss://*.relay.walletconnect.org wss://*.bridge.walletconnect.org https://*.walletconnect.com https://*.walletconnect.org https://api.cdp.coinbase.com;"
    },
  },
});
