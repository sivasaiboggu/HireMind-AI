/**
 * Bounded retry with a per-attempt timeout, for provider calls.
 *
 * A request that hangs forever is worse than a fast failure: every attempt
 * is capped, and transient failures (rate limits, 5xx, network blips) are
 * retried with exponential backoff. Permanent errors (bad key, unknown
 * model, malformed response, exhausted quota) are thrown immediately.
 */

export const REQUEST_TIMEOUT_MS = 60_000;
export const MAX_ATTEMPTS = 3;

const RETRYABLE =
  /429|500|502|503|504|rate.?limit|fetch failed|network|timed? ?out|ECONNRESET|ETIMEDOUT/i;

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

export function isRetryableError(error: unknown): boolean {
  const details = error as { message?: string; status?: unknown; statusText?: unknown; code?: unknown; errorDetails?: unknown } | null;
  const message = typeof error === 'string' ? error : details?.message ?? '';
  const status = details?.status;
  if (/quota|resource(?: has been)?[ _-]+exhausted/i.test(`${message} ${status} ${details?.statusText} ${details?.code}`) ||
      (Array.isArray(details?.errorDetails) &&
        details.errorDetails.some((detail) => String(detail?.['@type']).endsWith('.QuotaFailure')))) {
    return false;
  }
  return (
    RETRYABLE.test(message) ||
    status === 429 ||
    (typeof status === 'number' && status >= 500)
  );
}

export async function withRetry<T>(fn: () => Promise<T>): Promise<T> {
  for (let attempt = 0; ; attempt++) {
    let timeout: ReturnType<typeof setTimeout> | undefined;
    try {
      return await Promise.race([
        fn(),
        new Promise<never>((_, reject) => {
          timeout = setTimeout(() => reject(new Error('The AI request timed out after 60 seconds. Please try again.')), REQUEST_TIMEOUT_MS);
        }),
      ]);
    } catch (error) {
      if (attempt + 1 >= MAX_ATTEMPTS || !isRetryableError(error)) throw error;
    } finally {
      clearTimeout(timeout);
    }
    await sleep(500 * 2 ** attempt);
  }
}
