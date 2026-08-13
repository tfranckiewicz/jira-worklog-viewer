import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'
import { isExtensionPage } from './lib/browserEnv'

const rootElement = document.getElementById('root')!
const isExtensionTab = new URLSearchParams(window.location.search).get('view') === 'tab'

if (isExtensionPage() && !isExtensionTab) {
  document.documentElement.classList.add('extension-popup-page')
  document.body.classList.add('extension-popup-page')
  rootElement.classList.add('extension-popup')
}

createRoot(rootElement).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
