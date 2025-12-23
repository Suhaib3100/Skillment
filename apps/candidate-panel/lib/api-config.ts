/**
 * Centralized API configuration for the candidate panel
 * This ensures all API calls use the correct backend URL
 */

// Get API URL from environment variable or default to localhost
export const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000'

// API endpoints used by the candidate panel
export const API_ENDPOINTS = {
  // Authentication
  candidateLogin: `${API_URL}/api/candidates/login`,
  
  // Assessments
  candidateAssessments: `${API_URL}/api/candidates/assessments`,
  assessmentDetails: (candidateId: string) => `${API_URL}/api/candidates/assessments?candidateId=${encodeURIComponent(candidateId)}`,
  
  // Exam operations
  submitAssessment: `${API_URL}/api/candidates/submit-assessment`,
  
  // Proctoring
  proctoringEvent: `${API_URL}/api/proctoring/event`,
  proctoringMedia: `${API_URL}/api/proctoring/media`,
} as const

/**
 * Builds HTTP headers for JSON API requests and includes a Bearer `Authorization` header when a token is provided.
 *
 * @param token - Optional bearer token to include in the `Authorization` header
 * @returns A headers object containing `Content-Type: application/json` and `Authorization: Bearer <token>` when `token` is given
 */
export function getApiHeaders(token?: string | null): HeadersInit {
  const headers: HeadersInit = {
    'Content-Type': 'application/json',
  }
  
  if (token) {
    headers['Authorization'] = `Bearer ${token}`
  }
  
  return headers
}

/**
 * Perform an HTTP request to the given endpoint and return the parsed JSON response typed as `T`.
 *
 * Uses JSON `Content-Type` headers and, when available, includes an `Authorization: Bearer <token>` header read from sessionStorage under `authToken`. Merges any headers provided in `options`.
 *
 * @param endpoint - The full URL or path to request.
 * @param options - Optional fetch init options; provided headers are merged with default API headers.
 * @returns The parsed JSON response as type `T`.
 *
 * @throws An `Error` when the response has a non-OK status; the error message is taken from the response JSON `error` or `message` fields when present, otherwise from the HTTP status.
 */
export async function apiCall<T = any>(
  endpoint: string,
  options: RequestInit = {}
): Promise<T> {
  const token = typeof window !== 'undefined' ? sessionStorage.getItem('authToken') : null
  
  const response = await fetch(endpoint, {
    ...options,
    headers: {
      ...getApiHeaders(token),
      ...options.headers,
    },
  })
  
  if (!response.ok) {
    const errorData = await response.json().catch(() => ({ error: response.statusText }))
    throw new Error(errorData.error || errorData.message || `HTTP ${response.status}`)
  }
  
  return response.json()
}