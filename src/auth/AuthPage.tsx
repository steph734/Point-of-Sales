import { useEffect, useState, type CSSProperties, type FormEvent } from 'react'
import { ApiError, getBranches, logIn, signUp, type Branch } from './api.ts'
import { LogoMark, ShieldIcon } from './icons.tsx'
import PasswordField from './PasswordField.tsx'
import { saveUser } from './session.ts'
import Showcase from './Showcase.tsx'
import { useFitToHeight } from './useFitToHeight.ts'
import './auth.css'

type Mode = 'signin' | 'signup' | 'forgot'

type Notice = { type: 'success' | 'error'; text: string } | null

const COPY = {
  signin: {
    title: 'Welcome back',
    lede: 'Sign in to pick up right where your store left off.',
  },
  signup: {
    title: 'Start with Counterly',
    lede: 'Create your account and get your shop ready for its next sale.',
  },
  forgot: {
    title: 'Forgot your password?',
    lede: "Enter the email you use for Counterly and we'll send you a link to reset it.",
  },
}

export default function AuthPage({ mode }: { mode: Mode }) {
  const signup = mode === 'signup'
  const forgot = mode === 'forgot'
  const zoom = useFitToHeight()

  return (
    <div className={`auth auth--${mode}`} style={{ '--zoom': zoom } as CSSProperties}>
      <div className="auth-side">
        <header className="brand">
          <LogoMark />
          <span>Counterly</span>
        </header>

        <main className="auth-main">
          <div className="auth-box">
            <h1>{COPY[mode].title}</h1>
            <p className="lede">{COPY[mode].lede}</p>

            {!forgot && (
              <nav className="tabs" aria-label="Account">
                <a href="#/signin" aria-current={signup ? undefined : 'page'}>Sign in</a>
                <a href="#/signup" aria-current={signup ? 'page' : undefined}>Create account</a>
              </nav>
            )}

            {/* key resets the fields and messages when switching pages */}
            <AuthForm key={mode} mode={mode} />

            <p className="switch">
              {forgot ? (
                <a href="#/signin">
                  <span aria-hidden="true">←</span> Back to sign in
                </a>
              ) : (
                <>
                  {signup ? 'Already have an account? ' : 'New to Counterly? '}
                  <a href={signup ? '#/signin' : '#/signup'}>
                    {signup ? 'Sign in' : 'Create an account'}
                  </a>
                </>
              )}
            </p>
          </div>
        </main>

        <footer className="secure">
          <ShieldIcon />
          Secure access to your store
        </footer>
      </div>

      <Showcase recovery={forgot} />
    </div>
  )
}

function AuthForm({ mode }: { mode: Mode }) {
  const signup = mode === 'signup'
  const forgot = mode === 'forgot'
  const [notice, setNotice] = useState<Notice>(null)
  const [pending, setPending] = useState(false)
  const [branches, setBranches] = useState<Branch[] | null>(null)
  const [branchError, setBranchError] = useState('')

  useEffect(() => {
    if (!signup) return
    let ignore = false
    getBranches().then(
      (list) => {
        if (!ignore) setBranches(list)
      },
      (error: Error) => {
        if (!ignore) setBranchError(error.message)
      },
    )
    return () => {
      ignore = true
    }
  }, [signup])

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = event.currentTarget
    const data = new FormData(form)
    const email = String(data.get('email')).trim()
    const password = String(data.get('password'))

    if (forgot) {
      setNotice({ type: 'error', text: 'Password reset is not available yet.' })
      return
    }

    if (signup) {
      const confirm = form.elements.namedItem('confirm') as HTMLInputElement
      if (password !== confirm.value) {
        confirm.setCustomValidity('Passwords do not match.')
        confirm.reportValidity()
        return
      }
    }

    setNotice(null)
    setPending(true)
    try {
      if (signup) {
        const branch = branches?.find((b) => String(b.id) === data.get('branch'))
        if (!branch) return
        await signUp({
          fullName: String(data.get('name')).trim(),
          branchId: branch.id,
          email,
          password,
        })
        form.reset()
        setNotice({ type: 'success', text: 'Account created. You can sign in now.' })
      } else {
        const user = await logIn({ email, password })
        if (!user.token) throw new ApiError('Restart the server to finish the sign-in update.')
        saveUser(user, data.has('remember'))
        // App sends each role to its own home page.
        window.location.hash = '#/home'
      }
    } catch (error) {
      const message = error instanceof ApiError ? error.message : 'Something went wrong.'
      setNotice({
        type: 'error',
        // The server passes the database's wording through for a repeated email.
        text: /duplicate key.*email/i.test(message)
          ? 'An account with this email already exists.'
          : message,
      })
    } finally {
      setPending(false)
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      onInput={(event) => {
        const confirm = event.currentTarget.elements.namedItem('confirm')
        if (confirm instanceof HTMLInputElement) confirm.setCustomValidity('')
        setNotice(null)
      }}
    >
      {signup && (
        <>
          <div className="field">
            <label htmlFor="name">Your name</label>
            <input id="name" name="name" placeholder="Alex Morgan" autoComplete="name" required />
          </div>
          <div className="field">
            <label htmlFor="branch">Branch</label>
            <select id="branch" name="branch" defaultValue="" required>
              <option value="" disabled>
                {branchError ? "Couldn't load branches" : branches ? 'Select a branch' : 'Loading branches…'}
              </option>
              {branches?.map((branch) => (
                <option key={branch.id} value={branch.id}>{branch.name}</option>
              ))}
            </select>
            {branchError && <p className="notice error" role="alert">{branchError}</p>}
          </div>
        </>
      )}

      <div className="field">
        <label htmlFor="email">Email address</label>
        <input id="email" name="email" type="email" placeholder="you@yourstore.com" autoComplete="email" required />
      </div>

      {!forgot && (
        <PasswordField
          id="password"
          label="Password"
          placeholder={signup ? 'At least 8 characters' : 'Enter your password'}
          autoComplete={signup ? 'new-password' : 'current-password'}
          minLength={signup ? 8 : undefined}
          action={
            !signup && (
              <a className="forgot" href="#/forgot">
                Forgot password?
              </a>
            )
          }
        />
      )}

      {signup ? (
        <>
          <PasswordField id="confirm" label="Confirm password" placeholder="Re-enter your password" autoComplete="new-password" />
          <p className="hint">
            Use a password you don't use anywhere else to help keep your store account safe.
          </p>
        </>
      ) : forgot ? null : (
        <label className="remember">
          <input type="checkbox" name="remember" />
          Keep me signed in on this device
        </label>
      )}

      {/* always mounted so screen readers announce new messages */}
      <div role="status">
        {notice && <p className={`notice ${notice.type}`}>{notice.text}</p>}
      </div>

      <button type="submit" className="submit" disabled={pending}>
        {signup ? 'Create my account' : forgot ? 'Send reset link' : 'Sign in to your store'} <span aria-hidden="true">→</span>
      </button>
    </form>
  )
}
