/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_NASA_API_KEY?: string
  readonly VITE_APOD_BASE_URL?: string
  readonly VITE_APOD_WP_URL?: string
  readonly VITE_APOD_SOURCE?: string
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}
