import { Icon } from './icons.tsx'
import { Dialog } from './ui.tsx'

export default function LogoutDialog({ open, heldCount, onEndShift, onLogout, onStay }: {
  open: boolean
  heldCount: number
  onEndShift: () => void
  onLogout: () => void
  onStay: () => void
}) {
  const held = heldCount ? ` and ${heldCount} ${heldCount === 1 ? 'order is' : 'orders are'} on hold` : ''

  return (
    <Dialog title="Log out of Counterly?" onClose={onStay}>
      <span className="dialog-icon"><Icon name="logout" size={30} /></span>
      <h2>Log out of Counterly?</h2>
      {open ? (
        <>
          <p>
            Your shift is still open{held}.<br />
            End your shift first if you are done for the day.
          </p>
          <button type="button" className="btn btn--primary" onClick={onEndShift}>End shift first</button>
          <button type="button" className="btn" onClick={onLogout}>Log out, keep shift open</button>
        </>
      ) : (
        <>
          <p>Your shift has ended.</p>
          <button type="button" className="btn btn--primary" onClick={onLogout}>Log out</button>
        </>
      )}
      <button type="button" className="text-btn" onClick={onStay}>Stay signed in</button>
    </Dialog>
  )
}
