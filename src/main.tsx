import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import { App } from './App'
import { useItemStore, useClaimStore } from '@/store'

// Initialize theme from localStorage on app start
const savedTheme = localStorage.getItem('theme') || 'dark'
if (savedTheme === 'light') {
  document.documentElement.classList.remove('dark')
} else {
  document.documentElement.classList.add('dark')
}

// Clear any persisted auth session on fresh app load
// This ensures users always see the login flow on a new app session
// Users can remain logged in during the same session (for page refresh)
// but will start fresh when closing and reopening the browser
const isNewSession = !sessionStorage.getItem('_session_initialized')
if (isNewSession) {
  localStorage.removeItem('hkbk-laf-auth')
  sessionStorage.setItem('_session_initialized', 'true')
}

// Hydrate item and claim stores from localStorage on app start
useItemStore.getState().hydrate()
useClaimStore.getState().hydrate()

const rootElement = document.getElementById('root')
if (!rootElement) throw new Error('Root element #root not found')

createRoot(rootElement).render(
  <StrictMode>
    <App />
  </StrictMode>
)
