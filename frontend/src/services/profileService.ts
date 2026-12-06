import { apiRequest, apiDownload } from "./api";

import type {
  Profile,
  ProfileUpdateRequest,
  PasswordChangeRequest,
} from "../types/profile";

// Get the authenticated user's profile.
export async function getProfile(): Promise<Profile> {
  return apiRequest<Profile>("/api/v1/profile/");
}

// Update username.
export async function updateProfile(
  data: ProfileUpdateRequest,
): Promise<Profile> {
  return apiRequest<Profile>("/api/v1/profile/", {
    method: "PATCH",
    body: JSON.stringify(data),
  });
}

// Change password.
export async function changePassword(
  data: PasswordChangeRequest,
): Promise<void> {
  return apiRequest<void>("/api/v1/profile/password", {
    method: "PUT",
    body: JSON.stringify(data),
  });
}

// Upload profile picture.
export async function uploadProfilePicture(file: File): Promise<Profile> {
  const formData = new FormData();

  formData.append("upload", file);

  return apiRequest<Profile>("/api/v1/profile/picture", {
    method: "PUT",
    body: formData,
  });
}

// Remove profile picture.
export async function deleteProfilePicture(): Promise<void> {
  return apiRequest<void>("/api/v1/profile/picture", {
    method: "DELETE",
  });
}

// Retrieve the authenticated user's profile picture.
export async function getProfilePicture(): Promise<Blob> {
  return apiDownload("/api/v1/profile/picture");
}
