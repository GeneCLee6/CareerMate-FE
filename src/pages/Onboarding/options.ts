import { MessageKey, tr } from "../../i18n/i18n";
import { SelectOption } from "../../components/SelectField";

export const ONBOARDING_STEPS = [
    "onboarding.step.welcome",
    "onboarding.step.basic",
    "onboarding.step.finish",
] as const satisfies readonly MessageKey[];

// The role and field lists live with the types they belong to, so a new
// option cannot be added without the union knowing about it.
export { ROLE_OPTIONS, FIELD_OPTIONS } from "../../utils/profileOptions";

/**
 * `goal` is free text on the server; these are the presets the design offers.
 * The stored value stays the English wording; only the label is translated.
 */
function goal(value: string, key: MessageKey): SelectOption {
    return {
        value,
        get label() {
            return tr(key);
        },
    };
}

/** `goal` presets, in the order the design lists them. */
export const GOAL_OPTIONS: SelectOption[] = [
    goal("Looking for internship", "goal.internship"),
    goal("Looking for a full-time role", "goal.fullTime"),
    goal("Optimize my resume and get an internship", "goal.resume"),
    goal("Preparing for interviews", "goal.interviews"),
    goal("Growing my current skills", "goal.skills"),
];
