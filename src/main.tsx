import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'
import { ClerkProvider } from '@clerk/clerk-react'
import { ToasterProvider } from './provider/toast-provider.tsx'
import { ThemeProvider } from './provider/theme-provider.tsx'
import { getBlockingIssues, getEnvIssues } from './lib/envStatus'

const PUBLISHABLE_KEY = import.meta.env.VITE_CLERK_PUBLISHABLE_KEY
const blocking = getBlockingIssues()

const MissingEnvScreen = ({ issues }: { issues: ReturnType<typeof getEnvIssues> }) => (
  <div style={{ padding: '2rem', fontFamily: 'sans-serif', background: '#0b1021', color: '#e6e8f0', minHeight: '100vh' }}>
    <h1 style={{ fontSize: '1.8rem', marginBottom: '1rem' }}>Configuration Required</h1>
    <p style={{ marginBottom: '1rem' }}>Resolve the following before the app can start:</p>
    <ul style={{ lineHeight: 1.6 }}>
      {issues.map((i) => (
        <li key={i.service}><strong>{i.service}:</strong> {i.message}</li>
      ))}
    </ul>
    <p style={{ marginTop: '1.5rem' }}>Set the missing variables in your .env (see .env.example). For Gemini you may also set VITE_OFFLINE_MODE=true to proceed without AI calls.</p>
  </div>
)

const rootEl = document.getElementById('root')!

if (blocking.length) {
  createRoot(rootEl).render(<MissingEnvScreen issues={blocking} />)
} else {
  createRoot(rootEl).render(
    <StrictMode>
      <ClerkProvider publishableKey={PUBLISHABLE_KEY} afterSignOutUrl={"/"}>
        <ThemeProvider defaultTheme="dark" storageKey="vite-ui-theme">
          <App />
          <ToasterProvider />
        </ThemeProvider>
      </ClerkProvider>
    </StrictMode>,
  )
}
