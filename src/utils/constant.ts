export const OTP_EXPIRY_TIME = 10 * 60 * 1000
export const MAX_RETRIES = 5
export const RETRY_DELAY = 5000

// Email Status
export enum EmailStatus {
  PENDING = 'PENDING',
  SENT = 'SENT',
  FAILED = 'FAILED',
}
