export type UploadStatus = 'queued' | 'uploading' | 'done' | 'failed'

export interface UploadTask {
  id: string
  name: string
  status: UploadStatus
}

export interface UploadState {
  tasks: UploadTask[]
  activePollers: number
  submits: number
}
