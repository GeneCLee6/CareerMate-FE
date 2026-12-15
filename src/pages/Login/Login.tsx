import { tr, useT } from "../../i18n/i18n";
import { FormEvent, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import styled from "styled-components";
import AuthLayout from "../../components/AuthLayout";
import TextField from "../../components/TextField";
import PasswordField from "../../components/PasswordField";
import GradientButton from "../../components/GradientButton";
import AlertBanner from "../../components/AlertBanner";
import { useToast } from "../../components/Toast";
import { useAuth } from "../../context/AuthContext";
import { ApiError } from "../../api/client";
import * as authApi from "../../api/auth";
import type { VerifyEmailState } from "../VerifyEmail";
import {
    FieldErrors,
    LoginFormValues,
    validateLoginForm,
} from "../../utils/validators";
import { colors } from "../../styles/tokens";

const Title = styled.h1`
    margin: 0 0 8px;
    font-size: 40px;
    font-weight: 400;
    line-height: 1.2;
    color: ${colors.text};
`;

const Subtitle = styled.p`
    margin: 0;
    font-size: 15px;
    color: ${colors.textMuted};
`;

const Form = styled.form`
    display: flex;
    flex-direction: column;
    gap: 20px;
    margin-top: 40px;
`;

const BannerSlot = styled.div`
    margin-top: 16px;
`;

const Row = styled.div`
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 16px;
    margin-top: -4px;
`;

const Remember = styled.label`
    display: inline-flex;
    align-items: center;
    gap: 10px;
    font-size: 14px;
    color: ${colors.text};
    cursor: pointer;
`;

const Checkbox = styled.input`
    width: 18px;
    height: 18px;
    accent-color: #2f6bff;
    cursor: pointer;
`;

const Footer = styled.p`
    margin: 0;
    text-align: center;
    font-size: 14px;
    color: ${colors.textMuted};
`;

const TextLink = styled(Link)`
    font-size: 14px;
    color: ${colors.link};
    text-decoration: none;
    font-weight: 500;

    &:hover {
        text-decoration: underline;
    }
`;

const Login = () => {
    const t = useT();
    const [values, setValues] = useState<LoginFormValues>({
        email: "",
        password: "",
    });
    const [errors, setErrors] = useState<FieldErrors<LoginFormValues>>({});
    const [banner, setBanner] = useState<string | null>(null);
    const [remember, setRemember] = useState(false);
    const [submitting, setSubmitting] = useState(false);
    /** A rejected sign-in marks both fields without blaming either one. */
    const [credentialsRejected, setCredentialsRejected] = useState(false);

    const { signIn } = useAuth();
    const showToast = useToast();
    const navigate = useNavigate();
    const location = useLocation();

    // Set by ProtectedRoute when it bounced the user here.
    const redirectTo =
        (location.state as { from?: { pathname?: string } } | null)?.from
            ?.pathname ?? "/app";

    const setValue = (key: keyof LoginFormValues, value: string) => {
        setValues((prev) => ({ ...prev, [key]: value }));
    };

    async function handleSubmit(e: FormEvent<HTMLFormElement>) {
        e.preventDefault();

        const nextErrors = validateLoginForm(values);
        setErrors(nextErrors);

        const firstError = Object.values(nextErrors)[0];
        if (firstError) {
            setBanner(firstError);
            return;
        }

        setBanner(null);
        setCredentialsRejected(false);
        setSubmitting(true);

        try {
            const session = await authApi.login({
                email: values.email.trim(),
                password: values.password,
            });

            showToast(tr("login.success"));
            signIn(session, remember);
            window.setTimeout(
                () => navigate(redirectTo, { replace: true }),
                900
            );
        } catch (err) {
            if (err instanceof ApiError && err.isNetworkError) {
                setBanner(`\u{1F50C} ${err.message}`);
            } else if (err instanceof ApiError && err.status === 403) {
                // The password was right but the account was never verified.
                // Send them to the code screen rather than to a dead end.
                navigate("/verify-email", {
                    state: {
                        email: values.email.trim(),
                        notice: err.message,
                    } satisfies VerifyEmailState,
                });
                return;
            } else if (err instanceof ApiError && err.status === 401) {
                // Don't echo which half was wrong — the design shows one message.
                setBanner(tr("login.invalid"));
                setCredentialsRejected(true);
            } else if (err instanceof ApiError) {
                setBanner(err.message);
            } else {
                setBanner(tr("common.genericError"));
            }
            setSubmitting(false);
        }
    }

    return (
        <AuthLayout>
            <Title>{t("login.title")}</Title>
            <Subtitle>{t("login.subtitle")}</Subtitle>

            {banner && (
                <BannerSlot>
                    <AlertBanner>{banner}</AlertBanner>
                </BannerSlot>
            )}

            <Form onSubmit={handleSubmit} noValidate>
                <TextField
                    id="email"
                    name="email"
                    type="email"
                    label={t("field.email")}
                    placeholder={t("field.emailPlaceholder")}
                    autoComplete="email"
                    value={values.email}
                    invalid={Boolean(errors.email) || credentialsRejected}
                    onChange={(e) => setValue("email", e.target.value)}
                />
                <PasswordField
                    id="password"
                    name="password"
                    label={t("field.password")}
                    placeholder={t("field.passwordPlaceholder")}
                    autoComplete="current-password"
                    value={values.password}
                    invalid={Boolean(errors.password) || credentialsRejected}
                    onChange={(e) => setValue("password", e.target.value)}
                />

                <Row>
                    <Remember>
                        <Checkbox
                            type="checkbox"
                            checked={remember}
                            onChange={(e) => setRemember(e.target.checked)}
                        />
                        {t("login.remember")}
                    </Remember>
                    <TextLink to="/forgot-password">{t("login.forgot")}</TextLink>
                </Row>

                <GradientButton type="submit" disabled={submitting}>
                    {submitting ? t("login.submitting") : t("login.submit")}
                </GradientButton>

                <Footer>
                    {t("login.noAccount")}{" "}
                    <TextLink to="/register">{t("login.signUp")}</TextLink>
                </Footer>
            </Form>
        </AuthLayout>
    );
};

export default Login;
