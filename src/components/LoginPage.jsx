import { useMsal } from '@azure/msal-react'
import { loginRequest } from '../authConfig'

export default function LoginPage() {
  const { instance } = useMsal()

  const handleLogin = () => {
    instance.loginRedirect(loginRequest)
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-lumen-blue to-blue-900">
      <div className="bg-white rounded-2xl shadow-2xl p-10 w-full max-w-md text-center">
        {/* Logo / Branding */}
        <div className="mb-6">
          <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-lumen-blue mb-4">
            <span className="text-4xl">
              <img
                src="../assets/images/lumen.png"
                alt="Lumen"
                className="w-8 h-8 inline-block"
              />
            </span>          
          </div>
          <h1 className="text-3xl font-bold text-lumen-blue tracking-tight">
            Lumen Consulting
          </h1>
          <p className="text-gray-500 mt-1 text-sm">Business Portal</p>
        </div>

        <hr className="border-gray-200 mb-6" />

        <p className="text-gray-600 mb-6 text-sm">
          Sign in with your Microsoft account to access the Lumen Consulting portal.
        </p>

        <button
          onClick={handleLogin}
          className="w-full flex items-center justify-center gap-3 bg-lumen-blue hover:bg-blue-800 active:bg-blue-900 text-white font-semibold py-3 px-6 rounded-lg transition-colors duration-200 shadow-md hover:shadow-lg"
        >
          <MicrosoftIcon />
          Sign in with Microsoft
        </button>

        <p className="text-xs text-gray-400 mt-6">
          &copy; {new Date().getFullYear()} Lumen Consulting. All rights reserved.
        </p>
      </div>
    </div>
  )
}

function MicrosoftIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 21 21" xmlns="http://www.w3.org/2000/svg">
      <rect x="1" y="1" width="9" height="9" fill="#f25022" />
      <rect x="11" y="1" width="9" height="9" fill="#7fba00" />
      <rect x="1" y="11" width="9" height="9" fill="#00a4ef" />
      <rect x="11" y="11" width="9" height="9" fill="#ffb900" />
    </svg>
  )
}
