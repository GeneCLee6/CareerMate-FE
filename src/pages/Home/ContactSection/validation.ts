import { MessageKey, tr } from "../../../i18n/i18n";
export interface ContactFormValues {
    fullName: string;
    email: string;
    role: string;
    field: string;
    message: string;
}

export type ContactFieldName = keyof ContactFormValues;

export type ContactFormErrors = Partial<Record<ContactFieldName, string>>;

export const EMPTY_CONTACT_FORM: ContactFormValues = {
    fullName: "",
    email: "",
    role: "",
    field: "",
    message: "",
};

interface FieldRule {
    required?: boolean;
    minLength?: number;
    message: MessageKey;
}

const RULES: Partial<Record<ContactFieldName, FieldRule>> = {
    fullName: {
        required: true,
        minLength: 2,
        message: "contact.err.fullName",
    },
    message: {
        required: true,
        minLength: 10,
        message: "contact.err.message",
    },
    role: {
        required: true,
        message: "contact.err.role",
    },
};

export function validateContactField(
    name: ContactFieldName,
    value: string
): string | undefined {
    const rule = RULES[name];

    if (!rule) return undefined;

    const trimmed = value.trim();

    if (rule.required && !trimmed) {
        return tr(rule.message);
    }

    if (rule.minLength && trimmed.length < rule.minLength) {
        return tr(rule.message);
    }

    return undefined;
}

export function validateContactForm(
    values: ContactFormValues
): ContactFormErrors {
    const errors: ContactFormErrors = {};

    (Object.keys(RULES) as ContactFieldName[]).forEach((name) => {
        const error = validateContactField(name, values[name]);
        if (error) {
            errors[name] = error;
        }
    });

    return errors;
}
