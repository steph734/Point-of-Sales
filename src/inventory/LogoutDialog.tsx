import { Dialog } from '../cashier/ui.tsx'

export default function LogoutDialog({ unposted, onFinish, onLogout, onStay }: {
  unposted?: string
  onFinish: () => void
  onLogout: () => void
  onStay: () => void
}) {
  return (
    <Dialog title="Log out of Counterly?" onClose={onStay}>
      <h2>Log out of Counterly?</h2>
      {unposted ? (
        <>
          <p>The delivery for {unposted} is not posted to stock yet.</p>
          <button type="button" className="btn btn--primary" onClick={onFinish}>Finish receiving</button>
          <button type="button" className="btn" onClick={onLogout}>Log out anyway</button>
        </>
      ) : (
        <>
          <p>You will need to sign in again.</p>
          <button type="button" className="btn btn--primary" onClick={onLogout}>Log out</button>
        </>
      )}
      <button type="button" className="text-btn underline" onClick={onStay}>Stay signed in</button>
    </Dialog>
  )
}
