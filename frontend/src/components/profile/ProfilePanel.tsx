import { useEffect, useRef, useState } from "react";

import {
  UserRound,
  Mail,
  CalendarDays,
  ShieldCheck,
  ShieldAlert,
  Camera,
  Trash2,
  LockKeyhole,
  AtSign,
  LoaderCircle,
  CheckCircle2,
  AlertCircle,
  X,
  Save,
} from "lucide-react";

import type { ChangeEvent, FormEvent } from "react";

import type { Profile } from "../../types/profile";

import {
  getProfile,
  getProfilePicture,
  updateProfile,
  changePassword,
  uploadProfilePicture,
  deleteProfilePicture,
} from "../../services/profileService";

interface ProfilePanelProps {
  onClose: () => void;
}

function formatDate(date: string) {
  return new Date(date).toLocaleDateString(undefined, {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
}

export default function ProfilePanel({ onClose }: ProfilePanelProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [profile, setProfile] = useState<Profile | null>(null);
  const [profilePictureUrl, setProfilePictureUrl] = useState<string | null>(
    null,
  );

  const [isLoading, setIsLoading] = useState(true);
  const [isSavingUsername, setIsSavingUsername] = useState(false);
  const [isChangingPassword, setIsChangingPassword] = useState(false);
  const [isUploadingPicture, setIsUploadingPicture] = useState(false);
  const [isDeletingPicture, setIsDeletingPicture] = useState(false);

  const [username, setUsername] = useState("");
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  // Load profile information.
  useEffect(() => {
    let cancelled = false;

    const loadProfile = async () => {
      try {
        const result = await getProfile();

        if (!cancelled) {
          setProfile(result);
          setUsername(result.username);
        }
      } catch (err) {
        if (!cancelled) {
          setError(
            err instanceof Error ? err.message : "Unable to load your profile.",
          );
        }
      } finally {
        if (!cancelled) {
          setIsLoading(false);
        }
      }
    };

    void loadProfile();

    return () => {
      cancelled = true;
    };
  }, []);

  const clearMessages = () => {
    setError(null);
    setSuccess(null);
  };

  // Load profile picture through the authenticated API.
  useEffect(() => {
    let cancelled = false;
    let objectUrl: string | null = null;

    const loadProfilePicture = async () => {
      if (!profile?.profile_picture_url) {
        setProfilePictureUrl(null);
        return;
      }

      setProfilePictureUrl(null);

      try {
        const imageBlob = await getProfilePicture();

        if (!cancelled) {
          objectUrl = URL.createObjectURL(imageBlob);
          setProfilePictureUrl(objectUrl);
        }
      } catch (err) {
        if (!cancelled) {
          setProfilePictureUrl(null);

          setError(
            err instanceof Error
              ? err.message
              : "Unable to load your profile picture.",
          );
        }
      }
    };

    void loadProfilePicture();

    return () => {
      cancelled = true;

      if (objectUrl) {
        URL.revokeObjectURL(objectUrl);
      }
    };
  }, [profile?.profile_picture_url]);

  // Update username.
  const handleUsernameSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    clearMessages();

    const trimmedUsername = username.trim();

    if (trimmedUsername.length < 3 || trimmedUsername.length > 50) {
      setError("Username must contain between 3 and 50 characters.");
      return;
    }

    if (!/^[a-zA-Z0-9_.-]+$/.test(trimmedUsername)) {
      setError(
        "Username can only contain letters, numbers, underscores, dots, and hyphens.",
      );
      return;
    }

    if (trimmedUsername === profile?.username) {
      setError("Your username has not changed.");
      return;
    }

    try {
      setIsSavingUsername(true);

      const updatedProfile = await updateProfile({
        username: trimmedUsername,
      });

      setProfile(updatedProfile);
      setUsername(updatedProfile.username);

      setSuccess("Your username has been updated successfully.");
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to update your username.",
      );
    } finally {
      setIsSavingUsername(false);
    }
  };

  // Change password.
  const handlePasswordSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    clearMessages();

    if (newPassword.length < 8 || newPassword.length > 128) {
      setError("Your new password must contain between 8 and 128 characters.");
      return;
    }

    if (currentPassword.length === 0 || currentPassword.length > 128) {
      setError("Please enter your current password.");
      return;
    }

    if (newPassword !== confirmPassword) {
      setError("Your new passwords do not match.");
      return;
    }

    if (currentPassword === newPassword) {
      setError(
        "Your new password must be different from your current password.",
      );
      return;
    }

    try {
      setIsChangingPassword(true);

      await changePassword({
        current_password: currentPassword,
        new_password: newPassword,
      });

      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");

      setSuccess("Your password has been changed successfully.");
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to change your password.",
      );
    } finally {
      setIsChangingPassword(false);
    }
  };

  // Upload profile picture.
  const handlePictureChange = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];

    if (!file) return;

    clearMessages();

    const allowedTypes = ["image/jpeg", "image/png", "image/webp"];

    if (!allowedTypes.includes(file.type)) {
      setError("Please select a JPEG, PNG, or WebP image.");
      event.target.value = "";
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setError("Your profile picture must be smaller than 5 MB.");
      event.target.value = "";
      return;
    }

    try {
      setIsUploadingPicture(true);

      const updatedProfile = await uploadProfilePicture(file);

      setProfile(updatedProfile);
      setSuccess("Your profile picture has been updated.");
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to upload your profile picture.",
      );
    } finally {
      setIsUploadingPicture(false);
      event.target.value = "";
    }
  };

  // Remove profile picture.
  const handleDeletePicture = async () => {
    if (!profile?.profile_picture_url) return;

    const confirmed = window.confirm(
      "Are you sure you want to remove your profile picture?",
    );

    if (!confirmed) return;

    clearMessages();

    try {
      setIsDeletingPicture(true);

      await deleteProfilePicture();

      setProfile({
        ...profile,
        profile_picture_url: null,
      });

      setSuccess("Your profile picture has been removed.");
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to remove your profile picture.",
      );
    } finally {
      setIsDeletingPicture(false);
    }
  };

  const profilePictureUrl = getProfilePictureUrl(
    profile?.profile_picture_url ?? null,
  );

  if (isLoading) {
    return (
      <div className="flex min-h-96 items-center justify-center">
        <LoaderCircle size={32} className="animate-spin text-indigo-300" />
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="space-y-5">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-semibold text-white">My Profile</h2>

          <button
            type="button"
            onClick={onClose}
            className="rounded-xl border border-indigo-300/15 bg-indigo-500/10 p-2 text-indigo-200/60 transition hover:text-white"
          >
            <X size={20} />
          </button>
        </div>

        <div className="rounded-xl border border-red-400/20 bg-red-500/10 p-5 text-sm text-red-200">
          {error || "Unable to load your profile."}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-7">
      {/* Header */}
      <div className="flex items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-semibold text-white">My Profile</h2>

          <p className="mt-1 text-xs text-indigo-200/50">
            Manage your account and security settings
          </p>
        </div>

        <button
          type="button"
          onClick={onClose}
          title="Close Profile"
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-indigo-300/15 bg-indigo-500/10 text-indigo-200/60 transition hover:bg-red-500/15 hover:text-red-300"
        >
          <X size={20} />
        </button>
      </div>

      {/* Notifications */}
      {error && (
        <div className="flex items-center gap-3 rounded-xl border border-red-400/20 bg-red-500/10 p-4 text-sm text-red-200">
          <AlertCircle size={18} className="shrink-0" />
          <span>{error}</span>

          <button
            type="button"
            onClick={() => setError(null)}
            className="ml-auto"
          >
            <X size={16} />
          </button>
        </div>
      )}

      {success && (
        <div className="flex items-center gap-3 rounded-xl border border-emerald-400/20 bg-emerald-500/10 p-4 text-sm text-emerald-200">
          <CheckCircle2 size={18} className="shrink-0" />
          <span>{success}</span>

          <button
            type="button"
            onClick={() => setSuccess(null)}
            className="ml-auto"
          >
            <X size={16} />
          </button>
        </div>
      )}

      {/* Profile picture and account overview */}
      <section className="rounded-2xl border border-indigo-300/15 bg-indigo-950/20 p-5 sm:p-7">
        <div className="flex flex-col items-center gap-6 sm:flex-row">
          <div className="relative">
            {profilePictureUrl ? (
              <img
                src={profilePictureUrl}
                alt="Profile"
                className="h-28 w-28 rounded-full border-2 border-indigo-300/30 object-cover shadow-lg shadow-indigo-950/40"
              />
            ) : (
              <div className="flex h-28 w-28 items-center justify-center rounded-full border-2 border-indigo-300/20 bg-indigo-500/10 text-indigo-200">
                <UserRound size={48} />
              </div>
            )}

            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              disabled={isUploadingPicture}
              title="Change profile picture"
              className="absolute bottom-0 right-0 flex h-10 w-10 items-center justify-center rounded-full border-2 border-[#090b24] bg-indigo-500 text-white transition hover:bg-indigo-400 disabled:opacity-50"
            >
              {isUploadingPicture ? (
                <LoaderCircle size={18} className="animate-spin" />
              ) : (
                <Camera size={18} />
              )}
            </button>
          </div>

          <input
            ref={fileInputRef}
            type="file"
            accept="image/jpeg,image/png,image/webp"
            onChange={handlePictureChange}
            className="hidden"
          />

          <div className="min-w-0 flex-1 text-center sm:text-left">
            <h3 className="break-all text-xl font-semibold text-white">
              {profile.username}
            </h3>

            <p className="mt-1 break-all text-sm text-indigo-200/50">
              {profile.email}
            </p>

            <div className="mt-4 flex flex-wrap items-center justify-center gap-2 sm:justify-start">
              <span
                className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs ${
                  profile.is_active
                    ? "bg-emerald-500/10 text-emerald-300"
                    : "bg-red-500/10 text-red-300"
                }`}
              >
                <span className="h-1.5 w-1.5 rounded-full bg-current" />
                {profile.is_active ? "Active account" : "Inactive account"}
              </span>

              <span
                className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs ${
                  profile.is_email_verified
                    ? "bg-emerald-500/10 text-emerald-300"
                    : "bg-amber-500/10 text-amber-300"
                }`}
              >
                {profile.is_email_verified ? (
                  <ShieldCheck size={13} />
                ) : (
                  <ShieldAlert size={13} />
                )}

                {profile.is_email_verified
                  ? "Email verified"
                  : "Email not verified"}
              </span>
            </div>

            {profile.profile_picture_url && (
              <button
                type="button"
                onClick={handleDeletePicture}
                disabled={isDeletingPicture}
                className="mt-4 inline-flex items-center gap-2 text-xs text-red-300/70 transition hover:text-red-300 disabled:opacity-50"
              >
                {isDeletingPicture ? (
                  <LoaderCircle size={14} className="animate-spin" />
                ) : (
                  <Trash2 size={14} />
                )}
                Remove profile picture
              </button>
            )}

            <p className="mt-3 text-xs text-indigo-200/35">
              JPEG, PNG, or WebP. Maximum size: 5 MB.
            </p>
          </div>
        </div>
      </section>

      {/* Account information */}
      <section className="space-y-4">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-500/10 text-indigo-300">
            <UserRound size={19} />
          </div>

          <div>
            <h3 className="font-semibold text-white">Account Information</h3>
            <p className="text-xs text-indigo-200/40">
              Your registered account details
            </p>
          </div>
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          <div className="rounded-xl border border-indigo-300/10 bg-[#090b24]/60 p-4">
            <div className="flex items-center gap-2 text-xs text-indigo-200/40">
              <AtSign size={15} />
              Username
            </div>

            <p className="mt-2 break-all text-sm font-medium text-white">
              {profile.username}
            </p>
          </div>

          <div className="rounded-xl border border-indigo-300/10 bg-[#090b24]/60 p-4">
            <div className="flex items-center gap-2 text-xs text-indigo-200/40">
              <Mail size={15} />
              Email Address
            </div>

            <p className="mt-2 break-all text-sm font-medium text-white">
              {profile.email}
            </p>
          </div>

          <div className="rounded-xl border border-indigo-300/10 bg-[#090b24]/60 p-4 sm:col-span-2">
            <div className="flex items-center gap-2 text-xs text-indigo-200/40">
              <CalendarDays size={15} />
              Member Since
            </div>

            <p className="mt-2 text-sm font-medium text-white">
              {formatDate(profile.created_at)}
            </p>
          </div>
        </div>
      </section>

      {/* Change username */}
      <section className="rounded-2xl border border-indigo-300/15 bg-indigo-950/20 p-5 sm:p-6">
        <div className="mb-5 flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-500/10 text-indigo-300">
            <AtSign size={19} />
          </div>

          <div>
            <h3 className="font-semibold text-white">Change Username</h3>

            <p className="text-xs text-indigo-200/40">
              Choose a new username for your account
            </p>
          </div>
        </div>

        <form onSubmit={handleUsernameSubmit} className="space-y-4">
          <div>
            <label
              htmlFor="profile-username"
              className="mb-2 block text-sm text-indigo-100/70"
            >
              New Username
            </label>

            <input
              id="profile-username"
              type="text"
              value={username}
              onChange={(event) => setUsername(event.target.value)}
              minLength={3}
              maxLength={50}
              autoComplete="username"
              className="w-full rounded-xl border border-indigo-300/15 bg-[#090b24]/70 px-4 py-3 text-sm text-white outline-none transition placeholder:text-indigo-200/30 focus:border-indigo-400/50"
              placeholder="Enter a new username"
            />

            <p className="mt-2 text-xs text-indigo-200/35">
              3–50 characters. Letters, numbers, underscores, dots, and hyphens
              are allowed.
            </p>
          </div>

          <button
            type="submit"
            disabled={isSavingUsername || username.trim() === profile.username}
            className="flex items-center justify-center gap-2 rounded-xl bg-indigo-500 px-5 py-3 text-sm font-medium text-white transition hover:bg-indigo-400 disabled:cursor-not-allowed disabled:opacity-40"
          >
            {isSavingUsername ? (
              <LoaderCircle size={17} className="animate-spin" />
            ) : (
              <Save size={17} />
            )}
            Save Username
          </button>
        </form>
      </section>

      {/* Change password */}
      <section className="rounded-2xl border border-indigo-300/15 bg-indigo-950/20 p-5 sm:p-6">
        <div className="mb-5 flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-500/10 text-indigo-300">
            <LockKeyhole size={19} />
          </div>

          <div>
            <h3 className="font-semibold text-white">Change Password</h3>

            <p className="text-xs text-indigo-200/40">
              Keep your account secure with a strong password
            </p>
          </div>
        </div>

        <form onSubmit={handlePasswordSubmit} className="space-y-4">
          <div>
            <label
              htmlFor="current-password"
              className="mb-2 block text-sm text-indigo-100/70"
            >
              Current Password
            </label>

            <input
              id="current-password"
              type="password"
              value={currentPassword}
              onChange={(event) => setCurrentPassword(event.target.value)}
              maxLength={128}
              autoComplete="current-password"
              required
              className="w-full rounded-xl border border-indigo-300/15 bg-[#090b24]/70 px-4 py-3 text-sm text-white outline-none transition focus:border-indigo-400/50"
              placeholder="Enter your current password"
            />
          </div>

          <div>
            <label
              htmlFor="new-password"
              className="mb-2 block text-sm text-indigo-100/70"
            >
              New Password
            </label>

            <input
              id="new-password"
              type="password"
              value={newPassword}
              onChange={(event) => setNewPassword(event.target.value)}
              minLength={8}
              maxLength={128}
              autoComplete="new-password"
              required
              className="w-full rounded-xl border border-indigo-300/15 bg-[#090b24]/70 px-4 py-3 text-sm text-white outline-none transition focus:border-indigo-400/50"
              placeholder="Enter your new password"
            />
          </div>

          <div>
            <label
              htmlFor="confirm-password"
              className="mb-2 block text-sm text-indigo-100/70"
            >
              Confirm New Password
            </label>

            <input
              id="confirm-password"
              type="password"
              value={confirmPassword}
              onChange={(event) => setConfirmPassword(event.target.value)}
              maxLength={128}
              autoComplete="new-password"
              required
              className="w-full rounded-xl border border-indigo-300/15 bg-[#090b24]/70 px-4 py-3 text-sm text-white outline-none transition focus:border-indigo-400/50"
              placeholder="Confirm your new password"
            />
          </div>

          <p className="text-xs text-indigo-200/35">
            Your new password must contain between 8 and 128 characters.
          </p>

          <button
            type="submit"
            disabled={isChangingPassword}
            className="flex items-center justify-center gap-2 rounded-xl bg-indigo-500 px-5 py-3 text-sm font-medium text-white transition hover:bg-indigo-400 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {isChangingPassword ? (
              <LoaderCircle size={17} className="animate-spin" />
            ) : (
              <LockKeyhole size={17} />
            )}
            Change Password
          </button>
        </form>
      </section>
    </div>
  );
}
