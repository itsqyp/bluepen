import { useCallback, useEffect, useState } from "react";

import {
  FolderOpen,
  LoaderCircle,
  Search,
  AlertCircle,
  FolderPlus,
  Upload,
  X,
} from "lucide-react";

import type { FileItem as FileType, Folder } from "../../types/file";

import { getFiles, getFolders, downloadFile } from "../../services/fileService";

import FolderBreadcrumbs from "./FolderBreadcrumbs";
import FolderItem from "./FolderItem";
import FileItem from "./FileItem";
import FolderForm from "./FolderForm";
import FileUpload from "./FileUpload";

interface FileExplorerProps {
  onClose: () => void;
}

export default function FileExplorer({ onClose }: FileExplorerProps) {
  const [isFolderFormOpen, setIsFolderFormOpen] = useState(false);
  const [isUploadOpen, setIsUploadOpen] = useState(false);

  const [refreshKey, setRefreshKey] = useState(0);

  const [folders, setFolders] = useState<Folder[]>([]);
  const [files, setFiles] = useState<FileType[]>([]);

  const [currentFolderId, setCurrentFolderId] = useState<string | null>(null);

  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState("");

  // Load folders and refresh them after folder operations.
  useEffect(() => {
    let cancelled = false;

    const fetchFolders = async () => {
      try {
        const result = await getFolders();

        if (!cancelled) {
          setFolders(result);
        }
      } catch (err) {
        if (!cancelled) {
          setError(
            err instanceof Error ? err.message : "Unable to load folders.",
          );
        }
      }
    };

    void fetchFolders();

    return () => {
      cancelled = true;
    };
  }, [refreshKey]);

  // Load files whenever the current folder changes.
  useEffect(() => {
    let cancelled = false;

    const fetchFiles = async () => {
      try {
        setError(null);

        const result = await getFiles(currentFolderId);

        if (!cancelled) {
          setFiles(result);
        }
      } catch (err) {
        if (!cancelled) {
          setError(
            err instanceof Error ? err.message : "Unable to load files.",
          );
        }
      } finally {
        if (!cancelled) {
          setIsLoading(false);
        }
      }
    };

    void fetchFiles();

    return () => {
      cancelled = true;
    };
  }, [currentFolderId, refreshKey]);

  const refreshExplorer = () => {
    setIsLoading(true);
    setRefreshKey((previous) => previous + 1);
  };

  const navigateToFolder = useCallback((folderId: string | null) => {
    setIsLoading(true);
    setCurrentFolderId(folderId);
    setSearchQuery("");
  }, []);

  const handleDownload = async (file: FileType) => {
    try {
      await downloadFile(file);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to download file.");
    }
  };

  const currentFolders = folders.filter(
    (folder) => folder.parent_id === currentFolderId,
  );

  const filteredFolders = currentFolders.filter((folder) =>
    folder.name.toLowerCase().includes(searchQuery.toLowerCase()),
  );

  const filteredFiles = files.filter((file) =>
    file.original_filename.toLowerCase().includes(searchQuery.toLowerCase()),
  );

  const isEmpty = filteredFolders.length === 0 && filteredFiles.length === 0;

  return (
    <div className="w-full space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-5">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-indigo-300/15 bg-indigo-500/10 text-indigo-300">
              <FolderOpen size={22} />
            </div>

            <div>
              <h2 className="text-xl font-semibold text-white">My Files</h2>

              <p className="mt-1 text-xs text-indigo-200/50">
                Manage your files and folders
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            title="Close File Explorer"
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-indigo-300/15 bg-indigo-500/10 text-indigo-200/60 transition hover:bg-red-500/15 hover:text-red-300"
          >
            <X size={20} />
          </button>
        </div>

        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          {/* Search */}
          <div className="relative w-full sm:max-w-xs">
            <Search
              size={17}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-indigo-200/40"
            />

            <input
              type="text"
              value={searchQuery}
              onChange={(event) => setSearchQuery(event.target.value)}
              placeholder="Search this folder..."
              className="w-full rounded-xl border border-indigo-300/15 bg-[#090b24]/70 py-3 pl-10 pr-4 text-sm text-white outline-none transition placeholder:text-indigo-200/30 focus:border-indigo-400/50"
            />
          </div>

          {/* Actions */}
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setIsFolderFormOpen(true)}
              className="flex items-center gap-2 rounded-xl border border-indigo-300/20 bg-indigo-500/10 px-4 py-3 text-sm font-medium text-indigo-100 transition hover:bg-indigo-500/20"
            >
              <FolderPlus size={17} />
              New Folder
            </button>

            <button
              type="button"
              onClick={() => setIsUploadOpen(true)}
              className="flex items-center gap-2 rounded-xl bg-indigo-500 px-4 py-3 text-sm font-medium text-white transition hover:bg-indigo-400"
            >
              <Upload size={17} />
              Upload File
            </button>
          </div>
        </div>
      </div>

      {/* Breadcrumbs */}
      <div className="rounded-xl border border-indigo-300/10 bg-[#090b24]/50 px-4 py-3">
        <FolderBreadcrumbs
          folders={folders}
          currentFolderId={currentFolderId}
          onNavigate={navigateToFolder}
        />
      </div>

      {/* Error */}
      {error && (
        <div className="flex items-center gap-3 rounded-xl border border-red-400/20 bg-red-500/10 p-4 text-sm text-red-200">
          <AlertCircle size={18} />
          <span>{error}</span>
        </div>
      )}

      {/* Content */}
      {isLoading ? (
        <div className="flex min-h-52 items-center justify-center">
          <LoaderCircle size={28} className="animate-spin text-indigo-300" />
        </div>
      ) : isEmpty ? (
        <div className="flex min-h-64 flex-col items-center justify-center rounded-2xl border border-dashed border-indigo-300/15 bg-indigo-950/10 px-6 text-center">
          <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-indigo-500/10 text-indigo-300/60">
            <FolderOpen size={30} />
          </div>

          <h3 className="mt-5 text-base font-medium text-white">
            {searchQuery ? "No matching items" : "This folder is empty"}
          </h3>

          <p className="mt-2 max-w-sm text-sm text-indigo-200/40">
            {searchQuery
              ? "Try searching with a different name."
              : "Files and folders added here will appear in this space."}
          </p>
        </div>
      ) : (
        <div className="space-y-7">
          {/* Folders */}
          {filteredFolders.length > 0 && (
            <section>
              <h3 className="mb-3 text-xs font-semibold uppercase tracking-wider text-indigo-200/50">
                Folders ({filteredFolders.length})
              </h3>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3">
                {filteredFolders.map((folder) => (
                  <FolderItem
                    key={folder.id}
                    folder={folder}
                    onOpen={navigateToFolder}
                  />
                ))}
              </div>
            </section>
          )}

          {/* Files */}
          {filteredFiles.length > 0 && (
            <section>
              <h3 className="mb-3 text-xs font-semibold uppercase tracking-wider text-indigo-200/50">
                Files ({filteredFiles.length})
              </h3>

              <div className="grid grid-cols-1 gap-3 lg:grid-cols-2">
                {filteredFiles.map((file) => (
                  <FileItem
                    key={file.id}
                    file={file}
                    onDownload={handleDownload}
                  />
                ))}
              </div>
            </section>
          )}
        </div>
      )}

      {/* Folder creation modal */}
      {isFolderFormOpen && (
        <FolderForm
          parentId={currentFolderId}
          onClose={() => setIsFolderFormOpen(false)}
          onCreated={refreshExplorer}
        />
      )}

      {/* File upload modal */}
      {isUploadOpen && (
        <FileUpload
          folderId={currentFolderId}
          onClose={() => setIsUploadOpen(false)}
          onUploaded={refreshExplorer}
        />
      )}
    </div>
  );
}
