import { tr, useT } from "../../i18n/i18n";
import { FormEvent, useState } from "react";
import SelectField from "../../components/SelectField";
import TextField from "../../components/TextField";
import AlertBanner from "../../components/AlertBanner";
import { useToast } from "../../components/Toast";
import { useAuth } from "../../context/AuthContext";
import { ApiError } from "../../api/client";
import { updateProfile } from "../../api/users";
import { FIELD_OPTIONS, ROLE_OPTIONS } from "../Onboarding/options";
import { toUserField, toUserRole } from "../../utils/profileOptions";
import {
    PanelForm,
    PanelTitle,
    SaveButton,
    settingsInputRadius,
} from "./settingsStyles";
import { validateGoal } from "../../utils/validators";
import { LIMITS } from "../../utils/limits";

const CareerPanel = () => {
    const t = useT();
    const { user, updateUser } = useAuth();
    const showToast = useToast();

    const [role, setRole] = useState(user?.role ?? "");
    const [field, setField] = useState(user?.field ?? "");
    const [goal, setGoal] = useState(user?.goal ?? "");
    const [banner, setBanner] = useState<string | null>(null);
    const [saving, setSaving] = useState(false);

    async function handleSubmit(e: FormEvent<HTMLFormElement>) {
        e.preventDefault();

        const goalError = validateGoal(goal);
        if (goalError) {
            setBanner(goalError);
            return;
        }

        setBanner(null);
        setSaving(true);

        try {
            const updated = await updateProfile({
                fullName: user?.fullName ?? "",
                displayName: user?.displayName,
                ...(toUserRole(role) ? { role: toUserRole(role) } : {}),
                ...(toUserField(field) ? { field: toUserField(field) } : {}),
                ...(goal.trim() ? { goal: goal.trim() } : {}),
            });
            updateUser(updated);
            showToast(tr("career.saved"));
        } catch (err) {
            if (err instanceof ApiError) {
                setBanner(
                    err.isNetworkError ? `\u{1F50C} ${err.message}` : err.message
                );
            } else {
                setBanner(tr("common.genericError"));
            }
        } finally {
            setSaving(false);
        }
    }

    return (
        <section>
            <PanelTitle>{t("career.title")}</PanelTitle>
            {banner && <AlertBanner>{banner}</AlertBanner>}
            <PanelForm onSubmit={handleSubmit} noValidate>
                <SelectField
                    id="settings-role"
                    label={t("field.yourRole")}
                    options={ROLE_OPTIONS}
                    radius={settingsInputRadius}
                    value={role}
                    onChange={(e) => setRole(e.target.value as typeof role)}
                />
                <SelectField
                    id="settings-field"
                    label={t("field.yourField")}
                    options={FIELD_OPTIONS}
                    radius={settingsInputRadius}
                    value={field}
                    onChange={(e) => setField(e.target.value as typeof field)}
                />
                <TextField
                    id="settings-goal"
                    name="goal"
                    label={t("field.yourGoal")}
                    placeholder={t("field.goalPlaceholder")}
                    radius={settingsInputRadius}
                    maxLength={LIMITS.GOAL}
                    value={goal}
                    onChange={(e) => setGoal(e.target.value)}
                />
                <SaveButton type="submit" disabled={saving}>
                    {saving ? t("common.saving") : t("career.save")}
                </SaveButton>
            </PanelForm>
        </section>
    );
};

export default CareerPanel;
