export default function AccessNotice({ title, text, onRetry, onSignOut }: {
  title: string
  text?: string
  onRetry?: () => void
  onSignOut?: () => void
}) {
  return (
    <main className="access-notice" role="status">
      <h1>{title}</h1>
      {text && <p>{text}</p>}
      {onRetry && <button type="button" onClick={onRetry}>Try again</button>}
      {onSignOut && <button type="button" onClick={onSignOut}>Sign out</button>}
    </main>
  )
}
