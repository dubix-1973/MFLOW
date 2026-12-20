// Default to 'client' so a missing or broken config never exposes the admin UI
export const appMode = window.APP_CONFIG?.mode === 'admin' ? 'admin' : 'client'
export const isAdmin = appMode === 'admin'