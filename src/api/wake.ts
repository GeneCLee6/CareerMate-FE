/**
 * Waits for the API to be awake before a request is sent.
 *
 * The API runs on a host that stops it after 15 idle minutes, and a browser
 * request that arrives while it is stopped fails as a network error. Sending
 * that request again is not safe: a chat message could be stored, and paid
 * for, twice. So a request is held *before* it is sent. If the API has not
 * answered lately, `/health` is polled until it does, and only then does the
 * request go out, once.
 */

export const BASE_URL = (
    process.env.REACT_APP_API_BASE_URL ?? "http://localhost:3000/v1"
).replace(/\/$/, "");

const HEALTH_URL = `${BASE_URL.replace(/\/v1$/, "")}/health`;

/** Comfortably under the host's 15 minutes. */
const FRESH_MS = 10 * 60 * 1000;
const RETRY_DELAY_MS = 4000;
/** One attempt: the host can hold a request open while the API starts. */
const ATTEMPT_MS = 60 * 1000;
const GIVE_UP_MS = 2 * 60 * 1000;
/** An API that is awake answers sooner than this, so nobody sees a notice. */
const NOTICE_DELAY_MS = 2000;

let lastSeen: number | null = null;
let polling: Promise<boolean> | null = null;
let waiting = 0;
const listeners = new Set<() => void>();

/** Any answer from the API, an error included, proves it is awake. */
export function markServerSeen() {
    lastSeen = Date.now();
}

/** After a failed request, the next one checks first. */
export function markServerUnknown() {
    lastSeen = null;
}

function setWaiting(change: 1 | -1) {
    waiting += change;
    listeners.forEach((listener) => listener());
}

/** Whether a request has been held long enough to tell the visitor. */
export function isWaitingForServer(): boolean {
    return waiting > 0;
}

export function subscribeToWaiting(listener: () => void): () => void {
    listeners.add(listener);
    return () => {
        listeners.delete(listener);
    };
}

async function isHealthy(): Promise<boolean> {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), ATTEMPT_MS);
    try {
        const response = await fetch(HEALTH_URL, {
            cache: "no-store",
            signal: controller.signal,
        });
        return response.ok;
    } catch {
        return false;
    } finally {
        clearTimeout(timer);
    }
}

async function poll(): Promise<boolean> {
    const deadline = Date.now() + GIVE_UP_MS;
    for (;;) {
        if (await isHealthy()) {
            markServerSeen();
            return true;
        }
        // Waiting will not help someone who is offline.
        if (navigator.onLine === false || Date.now() >= deadline) return false;
        await new Promise((resolve) => setTimeout(resolve, RETRY_DELAY_MS));
    }
}

/** Everyone who is waiting shares one poll. */
function wake(): Promise<boolean> {
    if (lastSeen !== null && Date.now() - lastSeen < FRESH_MS) {
        return Promise.resolve(true);
    }
    polling ??= poll().finally(() => {
        polling = null;
    });
    return polling;
}

/** Starts the API ahead of time, quietly: nobody is waiting on it yet. */
export function warmUpServer() {
    void wake();
}

/**
 * Resolves true once the API is awake, or false if it never answered. Rejects
 * with an AbortError if `signal` aborts first.
 */
export async function waitForServer(signal?: AbortSignal): Promise<boolean> {
    let noticed = false;
    const timer = setTimeout(() => {
        noticed = true;
        setWaiting(1);
    }, NOTICE_DELAY_MS);
    let onAbort: (() => void) | undefined;

    try {
        if (!signal) return await wake();
        return await Promise.race([
            wake(),
            new Promise<never>((_, reject) => {
                onAbort = () =>
                    reject(new DOMException("Aborted", "AbortError"));
                if (signal.aborted) onAbort();
                else signal.addEventListener("abort", onAbort);
            }),
        ]);
    } finally {
        clearTimeout(timer);
        if (onAbort) signal?.removeEventListener("abort", onAbort);
        if (noticed) setWaiting(-1);
    }
}
