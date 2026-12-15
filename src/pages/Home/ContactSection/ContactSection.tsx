import { useT } from "../../../i18n/i18n";
import { FormEvent, useCallback, useState } from "react";
import styled from "styled-components";
import ArrowIcon from "../../../components/ArrowIcon";
import { landingColors, landingLayout } from "../../../styles/tokens";
import {
    ContactFormValues,
    ContactFormErrors,
    ContactFieldName,
    EMPTY_CONTACT_FORM,
    validateContactField,
    validateContactForm,
} from "./validation";
import { RequestStatus } from "./types";
import { sendContactMessage } from "./sendContactMessage";

const Container = styled.section`
    background-color: ${landingColors.surfaceContact};
    padding: 40px;
    width: 100%;
`;

const ContactContainer = styled.div`
    max-width: ${landingLayout.contentMaxWidthNarrow};
    margin: 0 auto;
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 80px;
    align-items: start;

    @media (max-width: ${landingLayout.mobile}) {
        grid-template-columns: 1fr;
        gap: 40px;
    }
`;

const ContactInfo = styled.div`
    display: flex;
    flex-direction: column;
    gap: 30px;
`;

const Title = styled.h2`
    font-size: 48px;
    font-weight: 700;
    line-height: 1.3;
    color: ${landingColors.heading};
    margin: 0;
`;

const Description = styled.p`
    margin: 0;
`;

const Details = styled.div`
    display: flex;
    flex-direction: column;
    gap: 24px;
    margin-top: 20px;
`;

const Detail = styled.div``;

const DetailLabel = styled.p`
    margin: 0;
`;

const DetailValue = styled.p`
    margin: 0;
`;

const AvailableTime = styled.p`
    margin: 0;
`;

const FormWrapper = styled.div`
    background-color: ${landingColors.surface};
    padding: 40px;
    border-radius: 16px;
`;

const Form = styled.form`
    display: flex;
    flex-direction: column;
    gap: 24px;
`;

const FormGroup = styled.div`
    display: flex;
    flex-direction: column;
    gap: 8px;
`;

const Label = styled.label`
    color: ${landingColors.heading};
`;

const fieldStyles = `
    width: 100%;
    padding: 14px 16px;
    font-size: 15px;
    font-family: inherit;
    color: ${landingColors.heading};
    background-color: ${landingColors.surface};
    border: 1px solid ${landingColors.border};
    border-radius: 8px;
    outline: none;
`;

const Input = styled.input`
    ${fieldStyles}

    &::placeholder {
        color: ${landingColors.placeholder};
    }
`;

const Select = styled.select`
    ${fieldStyles}
    appearance: none;
    background-image: url('data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><polyline points="6 9 12 15 18 9"></polyline></svg>');
    background-repeat: no-repeat;
    background-position: right 16px center;
    background-size: 16px;
`;

const Textarea = styled.textarea`
    ${fieldStyles}
    resize: vertical;
    min-height: 120px;

    &::placeholder {
        color: ${landingColors.placeholder};
    }
`;

const ErrorMessage = styled.div`
    color: ${landingColors.danger};
    font-size: 14px;
    font-weight: 400;
    margin-top: 4px;
`;

const StatusMessage = styled.p<{ $status: RequestStatus }>`
    margin: 0;
    font-size: 14px;
    color: ${({ $status }) => ($status === "error" ? landingColors.danger : landingColors.success)};
`;

const SubmitButton = styled.button`
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 8px;
    padding: 14px 32px;
    font-size: 16px;
    font-weight: 500;
    color: ${landingColors.surface};
    background-color: ${landingColors.heading};
    border: none;
    border-radius: 28px;
    cursor: pointer;
    align-self: flex-end;

    &:disabled {
        opacity: 0.6;
        cursor: not-allowed;
    }
`;

const ROLE_OPTIONS = [
    { value: "student", label: "contact.role.student" },
    { value: "professional", label: "contact.role.professional" },
    { value: "other", label: "contact.other" },
] as const;

const FIELD_OPTIONS = [
    { value: "software-engineering", label: "contact.field.software" },
    { value: "data-science", label: "contact.field.data" },
    { value: "cybersecurity", label: "contact.field.security" },
    { value: "other", label: "contact.other" },
] as const;

const ContactSection = () => {
    const t = useT();
    const [values, setValues] = useState<ContactFormValues>(EMPTY_CONTACT_FORM);
    const [errors, setErrors] = useState<ContactFormErrors>({});
    const [status, setStatus] = useState<RequestStatus>("idle");
    const [statusMessage, setStatusMessage] = useState("");

    const handleChange = useCallback(
        (name: ContactFieldName, value: string) => {
            setValues((prev) => ({ ...prev, [name]: value }));
        },
        []
    );

    const handleBlur = useCallback((name: ContactFieldName, value: string) => {
        setErrors((prev) => ({ ...prev, [name]: validateContactField(name, value) }));
    }, []);

    const handleSubmit = useCallback(
        async (e: FormEvent<HTMLFormElement>) => {
            e.preventDefault();

            const nextErrors = validateContactForm(values);
            setErrors(nextErrors);

            if (Object.keys(nextErrors).length > 0) {
                setStatus("error");
                setStatusMessage(t("contact.fixFields"));
                return;
            }

            try {
                setStatus("loading");
                setStatusMessage("");
                await sendContactMessage(values);
                setStatus("success");
                setStatusMessage(t("contact.sent"));
                setValues(EMPTY_CONTACT_FORM);
            } catch (err) {
                setStatus("error");
                setStatusMessage(
                    err instanceof Error
                        ? err.message
                        : t("common.genericError")
                );
            }
        },
        [values, t]
    );

    return (
        <Container id="contact">
            <ContactContainer>
                <ContactInfo>
                    <Title>
                        {t("contact.title1")}
                        <br />
                        {t("contact.title2")}
                    </Title>
                    <Description>
                        {t("contact.description")}
                    </Description>

                    <Details>
                        <Detail>
                            <DetailLabel>{t("contact.email")}</DetailLabel>
                            <DetailValue>Hello@careermate.com</DetailValue>
                        </Detail>
                        <Detail>
                            <DetailLabel>{t("contact.phone")}</DetailLabel>
                            <DetailValue>+61 123456789</DetailValue>
                        </Detail>
                        <AvailableTime>
                            {t("contact.hours")}
                        </AvailableTime>
                    </Details>
                </ContactInfo>

                <FormWrapper>
                    <Form id="contactForm" noValidate onSubmit={handleSubmit}>
                        <FormGroup>
                            <Label htmlFor="fullName">{t("field.fullName")}</Label>
                            <Input
                                type="text"
                                id="fullName"
                                name="fullName"
                                placeholder={t("field.fullNamePlaceholder")}
                                value={values.fullName}
                                onChange={(e) =>
                                    handleChange("fullName", e.target.value)
                                }
                                onBlur={(e) =>
                                    handleBlur("fullName", e.target.value)
                                }
                            />
                            {errors.fullName && (
                                <ErrorMessage>
                                    <span>{errors.fullName}</span>
                                </ErrorMessage>
                            )}
                        </FormGroup>

                        <FormGroup>
                            <Label htmlFor="email">{t("field.email")}</Label>
                            <Input
                                type="text"
                                id="email"
                                name="email"
                                placeholder={t("field.emailPlaceholder")}
                                value={values.email}
                                onChange={(e) =>
                                    handleChange("email", e.target.value)
                                }
                                onBlur={(e) =>
                                    handleBlur("email", e.target.value)
                                }
                            />
                            {errors.email && (
                                <ErrorMessage>
                                    <span>{errors.email}</span>
                                </ErrorMessage>
                            )}
                        </FormGroup>

                        <FormGroup>
                            <Label htmlFor="role">{t("contact.role")}</Label>
                            <Select
                                id="role"
                                name="role"
                                value={values.role}
                                onChange={(e) =>
                                    handleChange("role", e.target.value)
                                }
                                onBlur={(e) =>
                                    handleBlur("role", e.target.value)
                                }
                            >
                                <option value="">{t("contact.select")}</option>
                                {ROLE_OPTIONS.map((option) => (
                                    <option
                                        key={option.value}
                                        value={option.value}
                                    >
                                        {t(option.label)}
                                    </option>
                                ))}
                            </Select>
                            {errors.role && (
                                <ErrorMessage>
                                    <span>{errors.role}</span>
                                </ErrorMessage>
                            )}
                        </FormGroup>

                        <FormGroup>
                            <Label htmlFor="field">{t("field.yourField")}</Label>
                            <Select
                                id="field"
                                name="field"
                                value={values.field}
                                onChange={(e) =>
                                    handleChange("field", e.target.value)
                                }
                                onBlur={(e) =>
                                    handleBlur("field", e.target.value)
                                }
                            >
                                <option value="">{t("contact.select")}</option>
                                {FIELD_OPTIONS.map((option) => (
                                    <option
                                        key={option.value}
                                        value={option.value}
                                    >
                                        {t(option.label)}
                                    </option>
                                ))}
                            </Select>
                            {errors.field && (
                                <ErrorMessage>
                                    <span>{errors.field}</span>
                                </ErrorMessage>
                            )}
                        </FormGroup>

                        <FormGroup>
                            <Label htmlFor="message">{t("contact.message")}</Label>
                            <Textarea
                                id="message"
                                name="message"
                                placeholder={t("contact.messagePlaceholder")}
                                value={values.message}
                                onChange={(e) =>
                                    handleChange("message", e.target.value)
                                }
                                onBlur={(e) =>
                                    handleBlur("message", e.target.value)
                                }
                            />
                            {errors.message && (
                                <ErrorMessage>
                                    <span>{errors.message}</span>
                                </ErrorMessage>
                            )}
                        </FormGroup>

                        {status !== "idle" && status !== "loading" && statusMessage && (
                            <StatusMessage $status={status}>
                                {statusMessage}
                            </StatusMessage>
                        )}

                        <SubmitButton
                            type="submit"
                            disabled={status === "loading"}
                        >
                            {status === "loading" ? t("contact.sending") : t("contact.send")}
                            <ArrowIcon />
                        </SubmitButton>
                    </Form>
                </FormWrapper>
            </ContactContainer>
        </Container>
    );
};

export default ContactSection;
