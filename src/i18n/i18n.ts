import { useCallback, useSyncExternalStore } from "react";
import { en, MessageKey } from "./messages.en";
import { zhTW } from "./messages.zh-TW";

/**
 * The interface language. English is the source; Traditional Chinese
 * (zh-TW) must carry every key (`zhTW` is typed `Record<MessageKey, string>`,
 * and `i18n.test.ts` checks the key sets match).
 *
 * A first visit follows the browser's top preference: any Chinese (zh, zh-TW,
 * zh-HK, zh-Hant, zh-CN...) gets Traditional Chinese, anything else English.
 * A choice made with the language switch is stored and wins from then on.
 * `?lang=en` or `?lang=zh-TW` in the address forces that language and saves
 * it as the choice, so a link can open the site in a given language.
 *
 * The current language lives at module level so plain functions (validators,
 * API fallbacks) can translate with `tr()`; components use `useT()`, which
 * re-renders them when the language changes.
 */

export type Language = "en" | "zh-TW";
export const LANGUAGES: readonly Language[] = ["en", "zh-TW"];

const STORAGE_KEY = "careermate.language";
const DICTIONARIES: Record<Language, Record<MessageKey, string>> = {
    en,
    "zh-TW": zhTW,
};
const HTML_LANG: Record<Language, string> = { en: "en", "zh-TW": "zh-Hant-TW" };

export type MessageParams = Record<string, string | number>;

export function isLanguage(value: unknown): value is Language {
    return value === "en" || value === "zh-TW";
}

/** The first-visit language for a browser's preference list. */
export function detectLanguage(preferred: readonly string[] | undefined): Language {
    const top = preferred?.find((tag) => tag.trim() !== "");
    return top && /^zh(-|_|$)/i.test(top.trim()) ? "zh-TW" : "en";
}

function readStored(): Language | null {
    try {
        const stored = localStorage.getItem(STORAGE_KEY);
        return isLanguage(stored) ? stored : null;
    } catch {
        return null;
    }
}

function browserLanguages(): readonly string[] {
    if (typeof navigator === "undefined") return [];
    if (navigator.languages?.length) return navigator.languages;
    return navigator.language ? [navigator.language] : [];
}

function applyToDocument(language: Language) {
    if (typeof document !== "undefined") {
        document.documentElement.lang = HTML_LANG[language];
    }
}

/** `?lang=en` / `?lang=zh-TW` in the address, if present and valid. */
function fromUrl(): Language | null {
    try {
        const wanted = new URLSearchParams(window.location.search).get("lang");
        return isLanguage(wanted) ? wanted : null;
    } catch {
        return null;
    }
}

function store(language: Language) {
    try {
        localStorage.setItem(STORAGE_KEY, language);
    } catch {
        // Storage blocked: the choice lasts for this page view only.
    }
}

/** The address's ?lang= (saved as the choice), else the stored choice, else the browser's. */
function initialLanguage(): Language {
    const forced = fromUrl();
    if (forced) {
        store(forced);
        return forced;
    }
    return readStored() ?? detectLanguage(browserLanguages());
}

let current: Language = initialLanguage();
applyToDocument(current);
const listeners = new Set<() => void>();

export const getLanguage = (): Language => current;

/** Switches the interface language and remembers the choice. */
export function setLanguage(language: Language) {
    store(language);
    if (language === current) return;
    current = language;
    applyToDocument(language);
    listeners.forEach((listener) => listener());
}

/** Re-reads storage and the browser; for tests that simulate a fresh visit. */
export function resetLanguageForTests() {
    current = initialLanguage();
    applyToDocument(current);
    listeners.forEach((listener) => listener());
}

/** Fills `{name}` placeholders. */
function interpolate(template: string, params?: MessageParams): string {
    if (!params) return template;
    return template.replace(/\{(\w+)\}/g, (whole, name: string) =>
        name in params ? String(params[name]) : whole
    );
}

/** The message in the current language, for code outside components. */
export function tr(key: MessageKey, params?: MessageParams): string {
    return interpolate(DICTIONARIES[current][key] ?? en[key], params);
}

function subscribe(listener: () => void) {
    listeners.add(listener);
    return () => {
        listeners.delete(listener);
    };
}

/** The current language and its setter; re-renders on a switch. */
export function useLanguage(): [Language, (language: Language) => void] {
    const language = useSyncExternalStore(subscribe, getLanguage, getLanguage);
    return [language, setLanguage];
}

export type Translate = (key: MessageKey, params?: MessageParams) => string;

/** `t(key, params)` in the current language; the component re-renders on a switch. */
export function useT(): Translate {
    const [language] = useLanguage();
    return useCallback(
        (key: MessageKey, params?: MessageParams) =>
            interpolate(DICTIONARIES[language][key] ?? en[key], params),
        [language]
    );
}

export type { MessageKey };
