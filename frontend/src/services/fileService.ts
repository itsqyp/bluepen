import { apiDownload, apiRequest } from "./api";

import type {
  FileItem,
  FileMoveRequest,
  Folder,
  FolderCreateRequest,
  FolderMoveRequest,
  FolderRenameRequest,
} from "../types/file";

const FILE_ENDPOINT = "/api/v1/files";
const FOLDER_ENDPOINT = "/api/v1/folders";

// ======================================================
// FILE OPERATIONS
// ======================================================

/**
 * Upload a file.
 */
export async function uploadFile(
  file: File,
  folderId: string | null = null,
): Promise<FileItem> {
  const formData = new FormData();

  formData.append("uploaded_file", file);

  if (folderId) {
    formData.append("folder_id", folderId);
  }

  return apiRequest<FileItem>(`${FILE_ENDPOINT}/`, {
    method: "POST",
    body: formData,
  });
}

/**
 * Retrieve files.
 *
 * folderId = null retrieves files from the root directory.
 * includeAll = true retrieves files across all folders.
 */
export async function getFiles(
  folderId: string | null = null,
  includeAll = false,
): Promise<FileItem[]> {
  const params = new URLSearchParams();

  if (folderId) {
    params.set("folder_id", folderId);
  }

  if (includeAll) {
    params.set("include_all", "true");
  }

  const query = params.toString();

  return apiRequest<FileItem[]>(`${FILE_ENDPOINT}/${query ? `?${query}` : ""}`);
}

/**
 * Retrieve a single file's metadata.
 */
export async function getFile(fileId: string): Promise<FileItem> {
  return apiRequest<FileItem>(`${FILE_ENDPOINT}/${fileId}`);
}

/**
 * Move a file into another folder.
 *
 * Pass null to move it to the root directory.
 */
export async function moveFile(
  fileId: string,
  folderId: string | null,
): Promise<FileItem> {
  const payload: FileMoveRequest = {
    folder_id: folderId,
  };

  return apiRequest<FileItem>(`${FILE_ENDPOINT}/${fileId}/move`, {
    method: "PATCH",
    body: JSON.stringify(payload),
  });
}

/**
 * Download a file using authenticated API access.
 */
export async function downloadFile(file: FileItem): Promise<void> {
  const blob = await apiDownload(`${FILE_ENDPOINT}/${file.id}/download`);

  const objectUrl = URL.createObjectURL(blob);
  const link = document.createElement("a");

  link.href = objectUrl;
  link.download = file.original_filename;

  document.body.appendChild(link);
  link.click();
  link.remove();

  URL.revokeObjectURL(objectUrl);
}

/**
 * Delete a file.
 */
export async function deleteFile(fileId: string): Promise<void> {
  return apiRequest<void>(`${FILE_ENDPOINT}/${fileId}`, {
    method: "DELETE",
  });
}

// ======================================================
// FOLDER OPERATIONS
// ======================================================

/**
 * Retrieve all folders.
 */
export async function getFolders(): Promise<Folder[]> {
  return apiRequest<Folder[]>(`${FOLDER_ENDPOINT}/`);
}

/**
 * Retrieve a single folder.
 */
export async function getFolder(folderId: string): Promise<Folder> {
  return apiRequest<Folder>(`${FOLDER_ENDPOINT}/${folderId}`);
}

/**
 * Create a folder.
 */
export async function createFolder(data: FolderCreateRequest): Promise<Folder> {
  return apiRequest<Folder>(`${FOLDER_ENDPOINT}/`, {
    method: "POST",
    body: JSON.stringify(data),
  });
}

/**
 * Rename a folder.
 */
export async function renameFolder(
  folderId: string,
  data: FolderRenameRequest,
): Promise<Folder> {
  return apiRequest<Folder>(`${FOLDER_ENDPOINT}/${folderId}`, {
    method: "PATCH",
    body: JSON.stringify(data),
  });
}

/**
 * Move a folder.
 *
 * Pass null as parent_id to move it to the root directory.
 */
export async function moveFolder(
  folderId: string,
  parentId: string | null,
): Promise<Folder> {
  const payload: FolderMoveRequest = {
    parent_id: parentId,
  };

  return apiRequest<Folder>(`${FOLDER_ENDPOINT}/${folderId}/move`, {
    method: "PATCH",
    body: JSON.stringify(payload),
  });
}

/**
 * Delete a folder.
 */
export async function deleteFolder(folderId: string): Promise<void> {
  return apiRequest<void>(`${FOLDER_ENDPOINT}/${folderId}`, {
    method: "DELETE",
  });
}
