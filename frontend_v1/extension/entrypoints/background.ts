import { browser } from 'wxt/browser'

// Cookie configuration - should match web app
const AUTH_COOKIE_NAME = 'privy-auth-token'
const WEB_APP_URL = 'http://localhost:3000' // Vite dev server URL (port 3000 is allowed by Privy)
const LOGIN_SUCCESS_URL = `${WEB_APP_URL}/?login-success=true`

let authTabId: number | null = null

export default defineBackground(() => {
  console.log('Background script loaded', { id: browser.runtime.id })

  // Create offscreen document for Dynamic authentication
  createOffscreenDocument()

  // Set up periodic token refresh
  setupTokenRefresh()

  // Handle extension icon click to toggle side panel
  browser.action.onClicked.addListener(async (tab) => {
    if (!tab.id) return

    try {
      // Open the side panel for the current tab
      await browser.sidePanel.open({ tabId: tab.id })
    } catch (error) {
      console.error('Error opening side panel:', error)
    }
  })

  // Listen for tab updates (for login flow)
  browser.tabs.onUpdated.addListener(handleTabUpdate)

  // Listen for messages from sidepanel and forward to offscreen
  browser.runtime.onMessage.addListener(async (message, sender, sendResponse) => {
    console.log('Background: Received message:', message.type)
    
    if (message.type === 'DYNAMIC_LOGIN_REQUEST' || message.type === 'DYNAMIC_LOGOUT_REQUEST') {
      // Forward message to offscreen document
      browser.runtime.sendMessage(message).catch((err) => {
        console.error('Failed to forward message to offscreen:', err)
      })
    }

    // Handle LOGIN request - open web app for authentication
    if (message.type === 'LOGIN') {
      console.log('Background: Handling LOGIN request')
      handleLogin()
      sendResponse({ success: true })
      console.log('Background: LOGIN response sent')
      return true
    }

    // Handle CHECK_AUTH request - check stored auth status
    if (message.type === 'CHECK_AUTH') {
      console.log('Background: Handling CHECK_AUTH request')
      const authStatus = await checkAuthStatus()
      sendResponse(authStatus)
      return true
    }

    // Handle LOGOUT request
    if (message.type === 'LOGOUT') {
      console.log('Background: Handling LOGOUT request')
      await handleLogout()
      sendResponse({ success: true })
      return true
    }

    // Handle request to get auth token from web app cookies
    if (message.type === 'GET_WEB_AUTH_TOKEN') {
      console.log('Background: Handling GET_WEB_AUTH_TOKEN request')
      try {
        const token = await getAuthTokenFromCookie()
        sendResponse({ success: true, token })
      } catch (error) {
        console.error('Failed to get auth token from cookie:', error)
        sendResponse({ success: false, error: String(error) })
      }
      return true // Keep channel open for async response
    }

    console.log('Background: Unknown message type:', message.type)
    return false
  })
})

/**
 * Handle login request - opens web app for authentication
 */
async function handleLogin() {
  console.log('Background: handleLogin called')
  try {
    console.log('Background: Creating tab for:', `${WEB_APP_URL}?source=extension`)
    // Open web app with source=extension parameter
    const authTab = await browser.tabs.create({
      url: `${WEB_APP_URL}?source=extension`,
      active: true,
    })

    if (authTab.id) {
      authTabId = authTab.id
      console.log('Background: Opened auth tab:', authTabId)
    } else {
      console.warn('Background: Tab created but no ID')
    }
  } catch (error) {
    console.error('Background: Failed to open auth tab:', error)
  }
}

/**
 * Handle tab updates - watch for successful login
 */
async function handleTabUpdate(tabId: number, changeInfo: any, tab: any) {
  if (authTabId && tabId === authTabId && changeInfo.url) {
    // Check if URL indicates successful login
    if (changeInfo.url.includes('login-success=true')) {
      console.log('Login successful detected, retrieving cookies...')
      
      // Small delay to ensure cookie is set
      await new Promise((resolve) => setTimeout(resolve, 500))
      
      // Retrieve and store auth cookies
      await retrieveAuthCookies()
      
      // Close the auth tab
      try {
        await browser.tabs.remove(tabId)
        authTabId = null
        console.log('Auth tab closed')
      } catch (error) {
        console.error('Failed to close auth tab:', error)
      }
      
      // Notify extension that auth is ready
      browser.runtime.sendMessage({ type: 'AUTH_SUCCESS' }).catch(() => {
        // Ignore if no listeners
      })
    }
  }
}

/**
 * Retrieve auth cookies and store in extension storage
 */
async function retrieveAuthCookies() {
  try {
    const cookie = await browser.cookies.get({
      url: WEB_APP_URL,
      name: AUTH_COOKIE_NAME,
    })

    if (cookie && cookie.value) {
      // Store in extension storage
      await browser.storage.local.set({
        authToken: cookie.value,
        expiresAt: cookie.expirationDate,
        lastUpdated: Date.now(),
      })

      console.log('Auth token stored successfully')
      console.log('Token:', cookie.value.substring(0, 20) + '...')
      console.log('Expires:', cookie.expirationDate ? new Date(cookie.expirationDate * 1000).toISOString() : 'session')
    } else {
      console.log('No auth cookie found during retrieval')
    }
  } catch (error) {
    console.error('Failed to retrieve cookies:', error)
  }
}

/**
 * Check authentication status from storage
 */
async function checkAuthStatus() {
  try {
    const data = await browser.storage.local.get(['authToken', 'expiresAt', 'lastUpdated'])

    if (!data.authToken) {
      return { authenticated: false }
    }

    // Check if token is expired
    if (data.expiresAt && Date.now() / 1000 > data.expiresAt) {
      return { authenticated: false, expired: true }
    }

    return {
      authenticated: true,
      token: data.authToken,
      expiresAt: data.expiresAt,
      lastUpdated: data.lastUpdated,
    }
  } catch (error) {
    console.error('Failed to check auth status:', error)
    return { authenticated: false, error: String(error) }
  }
}

/**
 * Handle logout - clear stored tokens
 */
async function handleLogout() {
  try {
    // Clear extension storage
    await browser.storage.local.remove(['authToken', 'expiresAt', 'lastUpdated'])
    
    // Clear cookies
    await browser.cookies.remove({
      url: WEB_APP_URL,
      name: AUTH_COOKIE_NAME,
    })

    console.log('Logout successful, tokens cleared')
  } catch (error) {
    console.error('Failed to logout:', error)
  }
}

/**
 * Get authentication token from web app cookies
 */
async function getAuthTokenFromCookie(): Promise<string | null> {
  try {
    const cookie = await browser.cookies.get({
      url: WEB_APP_URL,
      name: AUTH_COOKIE_NAME,
    })

    if (cookie && cookie.value) {
      console.log('Auth token found in cookie:', cookie.value.substring(0, 20) + '...')
      return cookie.value
    }

    console.log('No auth token found in cookies')
    return null
  } catch (error) {
    console.error('Error reading auth cookie:', error)
    return null
  }
}

/**
 * Set up periodic token refresh
 */
function setupTokenRefresh() {
  // Check and refresh token every 5 minutes
  setInterval(async () => {
    await refreshAuthToken()
  }, 5 * 60 * 1000)
}

/**
 * Refresh authentication token if needed
 */
async function refreshAuthToken() {
  try {
    const data = await browser.storage.local.get(['authToken', 'expiresAt'])

    if (!data.authToken) return

    // Check if token expires in next hour
    const needsRefresh = data.expiresAt && (data.expiresAt - Date.now() / 1000) < 3600

    if (needsRefresh) {
      console.log('Token needs refresh, checking cookies...')
      // Re-read cookies in case Privy refreshed them on the web
      await retrieveAuthCookies()
    }
  } catch (error) {
    console.error('Failed to refresh token:', error)
  }
}

async function createOffscreenDocument() {
  // Check if offscreen document already exists
  try {
    const existingContexts = await browser.runtime.getContexts({
      contextTypes: ['OFFSCREEN_DOCUMENT' as any],
    })

    if (existingContexts.length > 0) {
      console.log('Offscreen document already exists')
      return
    }
  } catch (error) {
    console.log('getContexts not available, trying to create offscreen document anyway')
  }

  // Create offscreen document
  try {
    await (browser.offscreen as any).createDocument({
      url: 'offscreen.html',
      reasons: ['IFRAME_SCRIPTING' as any],
      justification: 'Dynamic authentication with iframe',
    })
    console.log('Offscreen document created')
  } catch (error) {
    console.error('Failed to create offscreen document:', error)
  }
}
