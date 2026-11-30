import { PublicClientApplication } from '@azure/msal-browser'

const clientId = '6b1d4dbe-581a-4d9c-8618-5334f83f4143' // import.meta.env.VITE_CLIENT_ID
const tenantId = 'common' //import.meta.env.VITE_TENANT_ID

export const msalConfig = {
  auth: {
    clientId,
    authority: `https://login.microsoftonline.com/${tenantId}`,
    redirectUri: "http://localhost:5173",
  },
  cache: {
    cacheLocation: 'sessionStorage',
    storeAuthStateInCookie: false,
  },
}

export const loginRequest = {
  scopes: ['openid', 'profile', 'User.Read'],
}

export const msalInstance = new PublicClientApplication(msalConfig)
