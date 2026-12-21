import { ApiError, apiClient, openStream } from "./client";
import {
    isWaitingForServer,
    markServerSeen,
    markServerUnknown,
    warmUpServer,
} from "./wake";

const fetchMock = jest.fn();
const ok = { ok: true, status: 200, json: async () => ({ success: true }) };

/** The path of every request made, in order. */
const paths = () =>
    fetchMock.mock.calls.map(([url]) => new URL(url).pathname);

/** Lets pending promises settle between timers. */
async function advance(ms: number) {
    for (let passed = 0; passed < ms; passed += 500) {
        jest.advanceTimersByTime(500);
        for (let i = 0; i < 10; i++) await Promise.resolve();
    }
}

/** The API refuses connections until `awake` is set. */
let awake: boolean;

beforeEach(() => {
    jest.useFakeTimers();
    awake = false;
    fetchMock.mockReset();
    fetchMock.mockImplementation(async () => {
        if (!awake) throw new TypeError("Failed to fetch");
        return ok;
    });
    global.fetch = fetchMock as unknown as typeof fetch;
    markServerUnknown();
});

afterEach(() => {
    jest.useRealTimers();
});

it("holds a request until the server is awake, then sends it once", async () => {
    const sent = apiClient.post("/auth/forgot-password", { email: "a@b.c" });
    await advance(10000);
    expect(paths()).not.toContain("/v1/auth/forgot-password");
    expect(isWaitingForServer()).toBe(true);

    awake = true;
    await advance(5000);
    await expect(sent).resolves.toEqual({ success: true });
    expect(
        paths().filter((path) => path === "/v1/auth/forgot-password")
    ).toHaveLength(1);
    expect(isWaitingForServer()).toBe(false);
});

it("skips the check while the server has answered lately", async () => {
    awake = true;
    markServerSeen();
    await apiClient.get("/users/me");
    expect(paths()).toEqual(["/v1/users/me"]);
});

it("checks again after a long idle spell", async () => {
    awake = true;
    markServerSeen();
    jest.setSystemTime(Date.now() + 11 * 60 * 1000);
    await apiClient.get("/users/me");
    expect(paths()).toEqual(["/health", "/v1/users/me"]);
});

it("never repeats a request that was sent and failed", async () => {
    markServerSeen();
    await expect(openStream("/chat/messages/stream", {})).rejects.toMatchObject({
        isNetworkError: true,
    });
    expect(paths()).toEqual(["/v1/chat/messages/stream"]);

    // The next one checks first.
    awake = true;
    await apiClient.get("/users/me");
    expect(paths().slice(1)).toEqual(["/health", "/v1/users/me"]);
});

it("gives up with a network error when the server never answers", async () => {
    const sent = apiClient.get("/users/me").catch((err) => err);
    await advance(130000);
    const err = (await sent) as ApiError;
    expect(err).toBeInstanceOf(ApiError);
    expect(err.isNetworkError).toBe(true);
    expect(paths()).not.toContain("/v1/users/me");
    expect(isWaitingForServer()).toBe(false);
});

it("stops waiting when the request is cancelled", async () => {
    const controller = new AbortController();
    const sent = openStream("/chat/messages/stream", {}, controller.signal).catch(
        (err) => err
    );
    await advance(5000);
    controller.abort();
    expect((await sent).name).toBe("AbortError");
    expect(isWaitingForServer()).toBe(false);

    awake = true;
    await advance(5000);
    expect(paths()).not.toContain("/v1/chat/messages/stream");
});

it("warms the server up without showing a notice", async () => {
    warmUpServer();
    await advance(6000);
    expect(paths()).toContain("/health");
    expect(isWaitingForServer()).toBe(false);
    awake = true;
    await advance(5000);
});
