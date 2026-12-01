export interface AttributeDef {
  key: string
  label: string
  abbr: string
}

export interface DVEntry {
  value: number
  label: string
  description: string
}

export interface CheckInput {
  attribute: number
  skill: number
  die: number
  dv?: number
  opponentTotal?: number
  luckSpent?: number
  supplemental?: boolean
  extraTime?: boolean
  reroll?: number
}

export interface CheckResult {
  total: number
  base: number
  die: number
  bonus: number
  target: number | null
  success: boolean | null
  criticalSuccess: boolean
  criticalFailure: boolean
  margin: number | null
  explanation: string[]
}
