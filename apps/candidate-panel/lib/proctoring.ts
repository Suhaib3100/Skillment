import { API_ENDPOINTS, getApiHeaders } from './api-config'

/**
 * Sends a proctoring event payload to the proctoring events endpoint.
 *
 * Sends `eventType`, `details`, a timestamp, and optional `candidateId` to the remote proctoring service using the current session's auth token. Failures are logged to the console and do not propagate to the caller.
 *
 * @param eventType - A short string identifying the type of proctoring event (e.g., "face_detected", "tab_switch").
 * @param details - Additional event-specific metadata to include in the payload.
 * @param candidateId - Optional identifier for the candidate associated with the event.
 */
export async function sendProctoringEvent(eventType: string, details: any = {}, candidateId?: string) {
  try {
    const authToken = sessionStorage.getItem('authToken')
    
  await fetch(API_ENDPOINTS.proctoringEvent, {
    method: 'POST',
      headers: getApiHeaders(authToken),
    body: JSON.stringify({
      eventType,
      details,
      timestamp: new Date().toISOString(),
      candidateId,
    }),
  });
  } catch (error) {
    // Silently ignore proctoring event failures to avoid disrupting the exam
    console.error('Failed to send proctoring event:', error)
  }
}

/**
 * Sends a proctoring media payload to the proctoring media API endpoint.
 *
 * Posts an object containing `mediaType`, `data`, `timestamp` (ISO 8601 string), and optional `candidateId` to the configured proctoring media endpoint. Failures are logged to the console and not propagated so proctoring errors do not disrupt the exam session.
 *
 * @param mediaType - The kind of media being sent (for example, "audio", "video", or "screenshot")
 * @param data - The media payload; format depends on `mediaType` (for example a base64 string, blob, or structured metadata)
 * @param candidateId - Optional identifier of the candidate to include with the payload
 */
export async function sendProctoringMedia(mediaType: string, data: any, candidateId?: string) {
  try {
    const authToken = sessionStorage.getItem('authToken')
    
  await fetch(API_ENDPOINTS.proctoringMedia, {
    method: 'POST',
      headers: getApiHeaders(authToken),
    body: JSON.stringify({
      mediaType,
      data,
      timestamp: new Date().toISOString(),
      candidateId,
    }),
  });
  } catch (error) {
    // Silently ignore proctoring media failures to avoid disrupting the exam
    console.error('Failed to send proctoring media:', error)
  }
} 