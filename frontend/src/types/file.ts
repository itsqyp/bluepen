export interface FileItem {
  id: string;
  folder_id: string | null;
  original_filename: string;
  storage_provider: string;
  mime_type: string;
  file_size_bytes: number;
  checksum_sha256: string | null;
  created_at: string;
  updated_at: string;
}

export interface Folder {
  id: string;
  parent_id: string | null;
  name: string;
  created_at: string;
  updated_at: string;
}

export interface FolderCreateRequest {
  name: string;
  parent_id?: string | null;
}

export interface FolderRenameRequest {
  name: string;
}

export interface FolderMoveRequest {
  parent_id: string | null;
}

export interface FileMoveRequest {
  folder_id: string | null;
}
