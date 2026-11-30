import { AuthenticatedTemplate, UnauthenticatedTemplate } from '@azure/msal-react'
import LoginPage from './components/LoginPage'
import HomePage from './components/HomePage'

export default function App() {
  return (
    <>
      <AuthenticatedTemplate>
        <HomePage />
      </AuthenticatedTemplate>
      <UnauthenticatedTemplate>
        <LoginPage />
      </UnauthenticatedTemplate>
    </>
  )
}
