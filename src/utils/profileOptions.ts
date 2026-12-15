import { MessageKey, tr } from "../i18n/i18n";
import { SelectOption } from "../components/SelectField";

/**
 * Mirrors `CareerMate-BE/src/users/profileOptions.js`, which is the source of
 * truth. These are the same codes, with labels written for a person.
 *
 * The types are derived from the arrays rather than written out beside them:
 * adding an option to the list is then enough, and cannot leave a union type a
 * version behind. Before this, `role` was typed `"Student" | "Other"` and the
 * call sites cast to it — so a new option would have compiled cleanly and been
 * sent as a value TypeScript had been told was impossible.
 */

export const USER_ROLES = [
    "Student",
    "Graduate",
    "Bootcamp",
    "SelfTaught",
    "CareerChanger",
    "Professional",
    "Other",
] as const;

export const USER_FIELDS = [
    "Frontend",
    "Backend",
    "FullStack",
    "Mobile",
    "DataScience",
    "MachineLearning",
    "DevOps",
    "Cloud",
    "QA",
    "Security",
    "Design",
    "ProductManagement",
    "Other",
] as const;

export type UserRole = (typeof USER_ROLES)[number];
export type UserField = (typeof USER_FIELDS)[number];

/** A SelectOption whose value is checked against the union. */
interface TypedOption<T extends string> extends SelectOption {
    value: T;
}

/**
 * An option whose label is read in the current interface language each time
 * it is shown (a getter), so the lists stay constants every screen can share.
 */
function option<T extends string>(value: T, key: MessageKey): TypedOption<T> {
    return {
        value,
        get label() {
            return tr(key);
        },
    };
}

export const ROLE_OPTIONS: TypedOption<UserRole>[] = [
    option("Student", "role.Student"),
    option("Graduate", "role.Graduate"),
    option("Bootcamp", "role.Bootcamp"),
    option("SelfTaught", "role.SelfTaught"),
    option("CareerChanger", "role.CareerChanger"),
    option("Professional", "role.Professional"),
    option("Other", "role.Other"),
];

export const FIELD_OPTIONS: TypedOption<UserField>[] = [
    option("Frontend", "fieldOption.Frontend"),
    option("Backend", "fieldOption.Backend"),
    option("FullStack", "fieldOption.FullStack"),
    option("Mobile", "fieldOption.Mobile"),
    option("DataScience", "fieldOption.DataScience"),
    option("MachineLearning", "fieldOption.MachineLearning"),
    option("DevOps", "fieldOption.DevOps"),
    option("Cloud", "fieldOption.Cloud"),
    option("QA", "fieldOption.QA"),
    option("Security", "fieldOption.Security"),
    option("Design", "fieldOption.Design"),
    option("ProductManagement", "fieldOption.ProductManagement"),
    option("Other", "fieldOption.Other"),
];

/** Narrows a string from a form back to the union, or undefined if unknown. */
export function toUserRole(value: string): UserRole | undefined {
    return USER_ROLES.find((role) => role === value);
}

export function toUserField(value: string): UserField | undefined {
    return USER_FIELDS.find((field) => field === value);
}
