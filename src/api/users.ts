import { apiClient, SuccessData, SuccessMessage } from "./client";
import { User } from "./auth";
import { UserField, UserRole } from "../utils/profileOptions";

/** Matches the backend's updateMeSchema. */
export interface UpdateProfileInput {
    fullName: string;
    displayName?: string;
    role?: UserRole;
    field?: UserField;
    goal?: string;
}

/**
 * `handlesUnauthorized` lets the caller treat a 401 itself: AuthContext checks
 * a stored session this way on load, where a 401 means the visitor's old
 * session lapsed while they were away, not that it just expired under them.
 */
export function getMe(
    options: { handlesUnauthorized?: boolean } = {}
): Promise<User> {
    return apiClient
        .get<SuccessData<User>>("/users/me", options)
        .then((res) => res.data);
}

export function updateProfile(input: UpdateProfileInput): Promise<User> {
    return apiClient
        .put<SuccessData<User>>("/users/me", input)
        .then((res) => res.data);
}

export function updatePassword(input: {
    currentPassword: string;
    newPassword: string;
}): Promise<string> {
    return apiClient
        .put<SuccessMessage>("/users/me/password", input, {
            // The server answers 401 when the current password is wrong.
            handlesUnauthorized: true,
        })
        .then((res) => res.message);
}

/** `fileKey` is the tmp/ key returned when the file was uploaded to S3. */
export function updateAvatar(fileKey: string): Promise<User> {
    return apiClient
        .post<SuccessData<User>>("/users/me/avatar", { fileKey })
        .then((res) => res.data);
}
