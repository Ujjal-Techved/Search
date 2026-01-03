// Error handling utilities

export class ApiError extends Error {
  constructor(
    public statusCode: number,
    public message: string,
  ) {
    super(message)
  }
}

export const handleApiError = (error: unknown): string => {
  if (error instanceof ApiError) {
    return error.message
  }
  if (error instanceof Error) {
    return error.message
  }
  return "An unknown error occurred"
}

export const handleApiSuccess = (message?: string): string => {
  return message || "Operation completed successfully"
}
