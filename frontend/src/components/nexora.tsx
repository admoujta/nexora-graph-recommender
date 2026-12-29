export function Nexora({ compact = false, admin = false }: { compact?: boolean; admin?: boolean }) {
  return <>
    <svg viewBox="0 0 36 32" className="nexora-symbol" aria-hidden="true">
      <path fill="currentColor" d="M1 30V2h7l19 22v6h-6L8 15v15z" />
      <path fill="var(--teal)" d="M18 2h17v28h-7V9H18z" />
    </svg>
    {!compact && <strong className="wordmark">NEXORA{admin && <span> Admin</span>}</strong>}
  </>
}
