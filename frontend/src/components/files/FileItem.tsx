import {
  File,
  FileImage,
  FileText,
  FileArchive,
  Download,
  Trash2,
  LoaderCircle,
} from "lucide-react";

import type { FileItem as FileType } from "../../types/file";

interface FileItemProps {
  file: FileType;
  onDownload: (file: FileType) => void;
  onDelete: (file: FileType) => void;
  isDeleting: boolean;
}

function getFileIcon(mimeType: string) {
  if (mimeType.startsWith("image/")) {
    return <FileImage size={21} />;
  }

  if (
    mimeType.includes("pdf") ||
    mimeType.includes("text") ||
    mimeType.includes("document")
  ) {
    return <FileText size={21} />;
  }

  if (
    mimeType.includes("zip") ||
    mimeType.includes("compressed") ||
    mimeType.includes("archive")
  ) {
    return <FileArchive size={21} />;
  }

  return <File size={21} />;
}

function formatFileSize(bytes: number): string {
  if (bytes === 0) return "0 Bytes";

  const units = ["Bytes", "KB", "MB", "GB"];
  const index = Math.floor(Math.log(bytes) / Math.log(1024));

  return `${(bytes / Math.pow(1024, index)).toFixed(index === 0 ? 0 : 2)} ${units[index]}`;
}

function formatDate(date: string): string {
  return new Date(date).toLocaleDateString(undefined, {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

export default function FileItem({
  file,
  onDownload,
  onDelete,
  isDeleting,
}: FileItemProps) {
  return (
    <div className="group flex items-center gap-3 rounded-xl border border-indigo-300/10 bg-indigo-950/20 p-4 transition duration-200 hover:border-indigo-300/30 hover:bg-indigo-900/30">
      <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-indigo-300/15 bg-indigo-500/10 text-indigo-300">
        {getFileIcon(file.mime_type)}
      </div>

      <div className="min-w-0 flex-1">
        <p
          title={file.original_filename}
          className="truncate text-sm font-medium text-white"
        >
          {file.original_filename}
        </p>

        <div className="mt-1 flex flex-wrap gap-x-3 text-xs text-indigo-200/40">
          <span>{formatFileSize(file.file_size_bytes)}</span>
          <span>{formatDate(file.updated_at)}</span>
        </div>
      </div>

      {/* Download */}
      <button
        type="button"
        title="Download file"
        onClick={() => onDownload(file)}
        disabled={isDeleting}
        className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-indigo-200/40 transition hover:bg-indigo-500/20 hover:text-white disabled:opacity-40"
      >
        <Download size={17} />
      </button>

      {/* Delete */}
      <button
        type="button"
        title="Delete file"
        onClick={() => onDelete(file)}
        disabled={isDeleting}
        className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-red-300/50 transition hover:bg-red-500/15 hover:text-red-300 disabled:opacity-40"
      >
        {isDeleting ? (
          <LoaderCircle size={17} className="animate-spin" />
        ) : (
          <Trash2 size={17} />
        )}
      </button>
    </div>
  );
}
