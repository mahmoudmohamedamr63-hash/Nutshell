/** An error response from the API (or the demo backend). `message` is safe to show to the user. */
export class ApiError extends Error {
  status: number;
  constructor(message: string, status: number) {
    super(message);
    this.status = status;
  }
}
