import { useEffect, useState } from 'react'
import { useLocation } from 'react-router-dom'

const HIDDEN_ON = ['/subscription'] // never interrupt payments

function useUpdateAvailable(interval = 60_000) {
  const [available, setAvailable] = useState(false)

  useEffect(() => {
    const check = async () => {
      if (document.visibilityState === 'hidden') return
      try {
        const res = await fetch('/version.json', { cache: 'no-store' })
        if (!res.ok) return
        const { version } = await res.json()
        if (version && version !== __APP_VERSION__) setAvailable(true)
      } catch {
        // offline or dev server: ignore
      }
    }
    const id = setInterval(check, interval)
    document.addEventListener('visibilitychange', check)
    return () => {
      clearInterval(id)
      document.removeEventListener('visibilitychange', check)
    }
  }, [interval])

  return available
}

export default function UpdateBanner() {
  const available = useUpdateAvailable()
  const [dismissed, setDismissed] = useState(false)
  const { pathname } = useLocation()

  if (!available || dismissed) return null
  if (HIDDEN_ON.some((p) => pathname.startsWith(p))) return null

  return (
    <div
      role="status"
      aria-live="polite"
      className="update-banner-in fixed inset-x-3 z-[1000] mx-auto flex max-w-md items-center gap-3
                 rounded-2xl border border-[#E8E6DC] bg-[#FAF9F5] p-3 pl-4
                 shadow-[0_8px_30px_rgba(20,20,19,0.12)]
                 dark:border-[#3D3D3A] dark:bg-[#30302E]"
      style={{ bottom: 'calc(env(safe-area-inset-bottom, 0px) + 12px)' }}
    >
      <svg
        viewBox="0 0 24 24"
        className="h-5 w-5 shrink-0 text-[#D97757]"
        fill="currentColor"
        aria-hidden="true"
      >
        <path d="M12 2l1.9 6.1L20 10l-6.1 1.9L12 18l-1.9-6.1L4 10l6.1-1.9L12 2z" />
      </svg>

      <div className="min-w-0 flex-1">
        <p className="font-serif text-[15px] leading-tight text-[#141413] dark:text-[#FAF9F5]">
          A new version is available
        </p>
        <p className="mt-0.5 text-xs text-[#73726C] dark:text-[#B0AEA5]">
          Refresh to get the latest updates.
        </p>
      </div>

      <button
        onClick={() => setDismissed(true)}
        className="rounded-lg px-2 py-1.5 text-sm text-[#73726C] hover:bg-black/5
                   dark:text-[#B0AEA5] dark:hover:bg-white/10"
      >
        Later
      </button>
      <button
        onClick={() => window.location.reload()}
        className="rounded-lg bg-[#C6613F] px-3.5 py-1.5 text-sm font-medium text-white
                   hover:bg-[#B5532F] active:scale-95"
      >
        Refresh
      </button>
    </div>
  )
}