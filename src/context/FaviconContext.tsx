import { createContext, useContext, useState, useEffect, ReactNode } from 'react'
import { principalFetch } from '@/lib/principal'

const API_BASE = import.meta.env.VITE_API_URL ?? 'http://localhost:4000/api'

interface FaviconContextValue {
  faviconUrl: string | null
  updateFavicon: (dataUrl: string) => void
  resetFavicon: () => void
}

const FaviconContext = createContext<FaviconContextValue>({
  faviconUrl: null,
  updateFavicon: () => {},
  resetFavicon: () => {},
})

export function FaviconProvider({ children }: { children: ReactNode }) {
  const [faviconUrl, setFaviconUrl] = useState<string | null>(null)

  useEffect(() => {
    fetch(`${API_BASE}/admin/public/branding`)
      .then(r => r.json())
      .then(json => {
        if (json.success && json.data?.platform_favicon) {
          setFaviconUrl(json.data.platform_favicon)
        }
      })
      .catch(() => {})
  }, [])

  function updateFavicon(dataUrl: string) {
    setFaviconUrl(dataUrl)
    principalFetch('/admin/principal/branding', { settings: { platform_favicon: dataUrl } }).catch(() => {})
  }

  function resetFavicon() {
    setFaviconUrl(null)
    principalFetch('/admin/principal/branding', { settings: { platform_favicon: '' } }).catch(() => {})
  }

  return (
    <FaviconContext.Provider value={{ faviconUrl, updateFavicon, resetFavicon }}>
      {children}
    </FaviconContext.Provider>
  )
}

export function useFavicon() {
  return useContext(FaviconContext)
}
