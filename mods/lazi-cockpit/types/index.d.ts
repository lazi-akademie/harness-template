export type Freigabe = 'oeffentlich' | 'wartet' | 'intern' | 'entwurf' | 'entzogen'

export type Eintrag = {
  id: string
  titel: string
  art: string
  freigabe: Freigabe
  seite: string
}

export type Budget = {
  text: string
  freiRestUsd: number
  freiMonatUsd: number
  bilderDieseStunde: { verbraucht: number; grenze: number }
  laufendeVideoJobs: { laufend: number; grenze: number }
}

export type Stand = {
  phase: 'laedt' | 'ok' | 'getrennt' | 'fehler'
  server?: string
  name?: string
  profilUrl?: string
  aiHub?: boolean
  budget?: Budget
  /** Fehlt, wenn die Liste gerade nicht abrufbar war; der Grund steht dann in `meldung`. */
  projekte?: Eintrag[]
  werke?: Eintrag[]
  aktualisiertUm?: number
  meldung?: string
}

declare module 'claude-code' {
  interface PluginState {
    'lazi-cockpit': { stand: Shaped<Stand> }
  }
}
