export interface FullProfile {
  userId: string
  name: string
  permissions: {
    billing: {
      manage: boolean
    }
  }
}

export interface ProfilePresence {
  userId: string
  name: string
  lastSeen: number
}

export type CachedProfile = FullProfile | ProfilePresence
