/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_TURNSTILE_SITE_KEY: string
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}

interface TurnstileRenderOptions {
  sitekey: string
  callback: (token: string) => void
  'expired-callback': () => void
  'error-callback': () => void
}

interface Window {
  turnstile?: {
    render: (element: HTMLElement, options: TurnstileRenderOptions) => string
    reset: (widgetId?: string) => void
  }
}
