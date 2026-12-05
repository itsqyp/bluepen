export interface Profile {
  id: string;
  username: string;
  email: string;
  profile_picture_url: string | null;
  is_active: boolean;
  is_email_verified: boolean;
  created_at: string;
  updated_at: string;
}

export interface ProfileUpdateRequest {
  username: string;
}

export interface PasswordChangeRequest {
  current_password: string;
  new_password: string;
}
