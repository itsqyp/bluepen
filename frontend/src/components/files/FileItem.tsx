import { File, FileImage, FileText, FileArchive, Download } from "lucide-react";

import type { FileItem as FileType } from "../../types/file";

interface FileItemProps {
  file: FileType;
  onDownload: (file: FileType) => void;
}

const FILE_ICONS = {
  image: FileImage,
  text: FileText,
  archive: FileArchive,
  default: File,
};

function getFileIcon(mimeType: string) {
  if (mimeType.startsWith("image/")) {
    return FILE_ICONS.image;
  }

  if (
    mimeType.includes("pdf") ||
    mimeType.includes("text") ||
    mimeType.includes("document")
  ) {
    return FILE_ICONS.text;
  }

  if (
    mimeType.includes("zip") ||
    mimeType.includes("compressed") ||
    mimeType.includes("archive")
  ) {
    return FILE_ICONS.archive;
  }

  return FILE_ICONS.default;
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

export default function FileItem({ file, onDownload }: FileItemProps) {
  const icon = getFileIcon(file.mime_type);

  return (
    <div className="group flex items-center gap-3 rounded-xl border border-indigo-300/10 bg-indigo-950/20 p-4 transition duration-200 hover:border-indigo-300/30 hover:bg-indigo-900/30">
      <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-indigo-300/15 bg-indigo-500/10 text-indigo-300">
        {icon({ size: 21 })}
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

      <button
        type="button"
        title="Download file"
        onClick={() => onDownload(file)}
        className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-indigo-200/40 transition hover:bg-indigo-500/20 hover:text-white"
      >
        <Download size={17} />
      </button>
    </div>
  );
}
