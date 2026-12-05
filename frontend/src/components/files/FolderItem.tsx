import { Folder, ChevronRight } from "lucide-react";
import type { Folder as FolderType } from "../../types/file";

interface FolderItemProps {
  folder: FolderType;
  onOpen: (folderId: string) => void;
}

export default function FolderItem({ folder, onOpen }: FolderItemProps) {
  return (
    <button
      type="button"
      onClick={() => onOpen(folder.id)}
      className="group flex w-full items-center gap-3 rounded-xl border border-indigo-300/10 bg-indigo-950/20 p-4 text-left transition duration-200 hover:border-indigo-300/30 hover:bg-indigo-900/30"
    >
      <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-indigo-300/15 bg-indigo-500/10 text-indigo-300 transition group-hover:bg-indigo-500/20">
        <Folder size={22} />
      </div>

      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-medium text-white">{folder.name}</p>

        <p className="mt-1 text-xs text-indigo-200/40">Folder</p>
      </div>

      <ChevronRight
        size={18}
        className="shrink-0 text-indigo-200/30 transition group-hover:translate-x-1 group-hover:text-indigo-200"
      />
    </button>
  );
}
