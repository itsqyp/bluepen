import { Folder, ChevronRight, Trash2, LoaderCircle } from "lucide-react";

import type { Folder as FolderType } from "../../types/file";

interface FolderItemProps {
  folder: FolderType;
  onOpen: (folderId: string) => void;
  onDelete: (folder: FolderType) => void;
  isDeleting: boolean;
}

export default function FolderItem({
  folder,
  onOpen,
  onDelete,
  isDeleting,
}: FolderItemProps) {
  return (
    <div className="group flex items-center gap-3 rounded-xl border border-indigo-300/10 bg-indigo-950/20 p-4 transition duration-200 hover:border-indigo-300/30 hover:bg-indigo-900/30">
      {/* Open folder */}
      <button
        type="button"
        onClick={() => onOpen(folder.id)}
        className="flex min-w-0 flex-1 items-center gap-3 text-left"
      >
        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-indigo-300/15 bg-indigo-500/10 text-indigo-300 transition group-hover:bg-indigo-500/20">
          <Folder size={22} />
        </div>

        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-medium text-white">
            {folder.name}
          </p>

          <p className="mt-1 text-xs text-indigo-200/40">Folder</p>
        </div>

        <ChevronRight
          size={18}
          className="shrink-0 text-indigo-200/30 transition group-hover:translate-x-1 group-hover:text-indigo-200"
        />
      </button>

      {/* Delete folder */}
      <button
        type="button"
        title="Delete folder"
        onClick={() => onDelete(folder)}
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
