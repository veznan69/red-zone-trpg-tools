export type CommitSource = 'session' | 'map' | 'documents' | 'dice'

type CommitListener = (source: CommitSource) => void

let listener: CommitListener | null = null
let applyingRemote = false

export function setCommitListener(next: CommitListener | null): void {
  listener = next
}

export function notifyStoreCommit(source: CommitSource): void {
  if (applyingRemote || !listener) return
  listener(source)
}

export function isApplyingRemote(): boolean {
  return applyingRemote
}

export function withRemoteApply<T>(action: () => T): T {
  applyingRemote = true
  try {
    return action()
  } finally {
    applyingRemote = false
  }
}
