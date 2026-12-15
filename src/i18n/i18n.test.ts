import { en } from "./messages.en";
import { zhTW } from "./messages.zh-TW";
import {
    detectLanguage,
    getLanguage,
    resetLanguageForTests,
    setLanguage,
    tr,
} from "./i18n";

const placeholders = (text: string) =>
    (text.match(/\{\w+\}/g) ?? []).sort().join(",");

afterEach(() => {
    localStorage.clear();
    setLanguage("en");
    localStorage.clear();
});

describe("the dictionaries", () => {
    it("have identical keys", () => {
        expect(Object.keys(zhTW).sort()).toEqual(Object.keys(en).sort());
    });

    it("have no empty text", () => {
        for (const [key, text] of [...Object.entries(en), ...Object.entries(zhTW)]) {
            expect(`${key}: ${text.trim()}`).not.toBe(`${key}: `);
        }
    });

    it("use the same placeholders in both languages", () => {
        for (const key of Object.keys(en) as (keyof typeof en)[]) {
            expect(`${key}: ${placeholders(zhTW[key])}`).toBe(
                `${key}: ${placeholders(en[key])}`
            );
        }
    });

    it("keep Chinese out of the English text", () => {
        const chinese = Object.entries(en).filter(([, text]) => /[一-鿿]/.test(text));
        expect(chinese).toEqual([]);
    });
});

describe("detectLanguage", () => {
    it.each(["zh", "zh-TW", "zh-HK", "zh-Hant", "zh-Hant-TW", "zh-CN", "ZH-tw"])(
        "gives Traditional Chinese to %s",
        (tag) => expect(detectLanguage([tag, "en"])).toBe("zh-TW")
    );

    it.each([["en-AU"], ["ja-JP", "zh-TW"], ["fr"]])(
        "gives English when the top language is %s",
        (...tags) => expect(detectLanguage(tags)).toBe("en")
    );

    it("falls back to English when the browser says nothing", () => {
        expect(detectLanguage([])).toBe("en");
        expect(detectLanguage(undefined)).toBe("en");
    });
});

describe("the chosen language", () => {
    it("is remembered, wins over the browser, and sets <html lang>", () => {
        setLanguage("zh-TW");
        expect(getLanguage()).toBe("zh-TW");
        expect(document.documentElement.lang).toBe("zh-Hant-TW");
        expect(tr("menu.logout")).toBe("登出");

        // A fresh visit in an English browser keeps the stored choice
        resetLanguageForTests();
        expect(getLanguage()).toBe("zh-TW");
    });

    it("follows the browser on a first visit", () => {
        const languages = jest
            .spyOn(window.navigator, "languages", "get")
            .mockReturnValue(["zh-TW", "en"]);
        resetLanguageForTests();
        expect(getLanguage()).toBe("zh-TW");
        languages.mockRestore();
        localStorage.clear();
        resetLanguageForTests();
        expect(getLanguage()).toBe("en");
    });

    it("takes ?lang= from the address and saves it as the choice", () => {
        window.history.pushState({}, "", "/?lang=zh-TW");
        resetLanguageForTests();
        expect(getLanguage()).toBe("zh-TW");
        expect(localStorage.getItem("careermate.language")).toBe("zh-TW");

        window.history.pushState({}, "", "/?lang=en");
        resetLanguageForTests();
        expect(getLanguage()).toBe("en");

        // An unknown value is ignored
        window.history.pushState({}, "", "/?lang=fr");
        localStorage.clear();
        resetLanguageForTests();
        expect(getLanguage()).toBe("en");
        window.history.pushState({}, "", "/");
    });

    it("fills placeholders", () => {
        expect(tr("otp.digit", { index: 2, length: 6 })).toBe("Digit 2 of 6");
    });
});
