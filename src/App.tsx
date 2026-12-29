import { useSyncExternalStore } from 'react'
import AuthPage from './auth/AuthPage.tsx'

function subscribe(onChange: () => void) {
  window.addEventListener('hashchange', onChange)
  return () => window.removeEventListener('hashchange', onChange)
}

function App() {
  const hash = useSyncExternalStore(subscribe, () => window.location.hash)
  const mode = hash === '#/signup' ? 'signup' : hash === '#/forgot' ? 'forgot' : 'signin'

  return <AuthPage mode={mode} />
}

export default App
