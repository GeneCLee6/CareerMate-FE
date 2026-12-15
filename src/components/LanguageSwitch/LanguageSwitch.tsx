import styled from "styled-components";
import { LANGUAGES, useLanguage, useT } from "../../i18n/i18n";
import { colors } from "../../styles/tokens";

const Group = styled.div`
    display: inline-flex;
    align-items: center;
    flex: none;
    padding: 2px;
    border: 1px solid ${colors.border};
    border-radius: 999px;
    background: ${colors.surface};
`;

const Option = styled.button<{ $active: boolean }>`
    min-width: 36px;
    height: 28px;
    padding: 0 10px;
    border: 0;
    border-radius: 999px;
    background: ${({ $active }) => ($active ? colors.text : "transparent")};
    color: ${({ $active }) => ($active ? colors.surface : colors.label)};
    font: inherit;
    font-size: 13px;
    font-weight: 600;
    line-height: 1;
    cursor: pointer;

    &:focus-visible {
        outline: 2px solid ${colors.borderFocus};
        outline-offset: 2px;
    }
`;

/** Each language named in itself, so either reader can find their own. */
const LABEL: Record<(typeof LANGUAGES)[number], string> = {
    en: "EN",
    "zh-TW": "中文",
};

/** "EN / 中文": switches the interface language; the choice is remembered. */
const LanguageSwitch = () => {
    const t = useT();
    const [language, setLanguage] = useLanguage();
    return (
        <Group role="group" aria-label={t("language.label")}>
            {LANGUAGES.map((value) => (
                <Option
                    key={value}
                    type="button"
                    lang={value}
                    $active={value === language}
                    aria-pressed={value === language}
                    onClick={() => setLanguage(value)}
                >
                    {LABEL[value]}
                </Option>
            ))}
        </Group>
    );
};

export default LanguageSwitch;
