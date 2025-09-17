import type { CreationMode } from "../App";

// Define rate limits
const TEXT_ONLY_LIMIT = 10; // 10 pins per minute for imagen-4.0-generate-001
const TEXT_IMAGE_LIMIT = 20; // 20 pins per minute for gemini-2.5-flash-image-preview
const LIMIT_PERIOD = 60 * 1000; // 60 seconds in milliseconds

type RateLimitKey = CreationMode;

const getLimitForMode = (mode: RateLimitKey): number => {
    return mode === 'text-only' ? TEXT_ONLY_LIMIT : TEXT_IMAGE_LIMIT;
}

/**
 * Retrieves and filters timestamps from localStorage for a given API key.
 * @param key The identifier for the rate limit (e.g., 'text-only').
 * @returns An array of timestamps from the last minute.
 */
function getRecentTimestamps(key: RateLimitKey): number[] {
    const now = Date.now();
    const storedTimestampsRaw = localStorage.getItem(`rate_limit_${key}`);
    if (!storedTimestampsRaw) {
        return [];
    }
    try {
        const timestamps: number[] = JSON.parse(storedTimestampsRaw);
        return timestamps.filter(ts => (now - ts) < LIMIT_PERIOD);
    } catch (e) {
        console.error("Failed to parse rate limit timestamps:", e);
        return [];
    }
}

/**
 * Checks if a new API call would exceed the rate limit.
 * @param key The identifier for the rate limit.
 * @param count The number of pins to be generated in this call.
 * @returns An object indicating if the user is limited and how long they need to wait.
 */
export function checkRateLimit(key: RateLimitKey, count: number): { limited: boolean, timeToWait: number } {
    const limit = getLimitForMode(key);
    const recentTimestamps = getRecentTimestamps(key);

    if (recentTimestamps.length + count > limit) {
        const oldestTimestampInWindow = Math.min(...recentTimestamps);
        const timeToWait = Math.ceil((LIMIT_PERIOD - (Date.now() - oldestTimestampInWindow)) / 1000);
        return { limited: true, timeToWait: Math.max(1, timeToWait) }; // Ensure wait time is at least 1s
    }

    return { limited: false, timeToWait: 0 };
}

/**
 * Records a new API call by adding timestamps to localStorage.
 * @param key The identifier for the rate limit.
 * @param count The number of pins that were generated.
 */
export function recordApiCall(key: RateLimitKey, count: number): void {
    const recentTimestamps = getRecentTimestamps(key);
    const newTimestamps = Array.from({ length: count }, () => Date.now());
    
    const updatedTimestamps = [...recentTimestamps, ...newTimestamps];
    
    try {
        localStorage.setItem(`rate_limit_${key}`, JSON.stringify(updatedTimestamps));
    } catch (e) {
        console.error("Failed to save rate limit timestamps to localStorage:", e);
    }
}
