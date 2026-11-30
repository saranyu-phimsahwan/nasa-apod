export class ApodError extends Error {
  readonly status: number
  constructor(message: string, status: number) {
    super(message)
    this.name = 'ApodError'
    this.status = status
  }
}
