import { ChevronRight, Home } from "lucide-react";
import type { Folder } from "../../types/file";

interface FolderBreadcrumbsProps {
  folders: Folder[];
  currentFolderId: string | null;
  onNavigate: (folderId: string | null) => void;
}

export default function FolderBreadcrumbs({
  folders,
  currentFolderId,
  onNavigate,
}: FolderBreadcrumbsProps) {
  const folderMap = new Map(folders.map((folder) => [folder.id, folder]));

  const breadcrumbs: Folder[] = [];
  let current = currentFolderId ? folderMap.get(currentFolderId) : undefined;

  const visited = new Set<string>();

  while (current && !visited.has(current.id)) {
    visited.add(current.id);
    breadcrumbs.unshift(current);

    current = current.parent_id ? folderMap.get(current.parent_id) : undefined;
  }

  return (
    <nav className="flex flex-wrap items-center gap-2 text-sm">
      <button
        type="button"
        onClick={() => onNavigate(null)}
        className="flex items-center gap-2 text-indigo-200/60 transition hover:text-white"
      >
        <Home size={16} />
        <span>My Files</span>
      </button>

      {breadcrumbs.map((folder, index) => {
        const isLast = index === breadcrumbs.length - 1;

        return (
          <div key={folder.id} className="flex items-center gap-2">
            <ChevronRight size={15} className="text-indigo-300/30" />

            <button
              type="button"
              disabled={isLast}
              onClick={() => onNavigate(folder.id)}
              className={`max-w-40 truncate transition ${
                isLast
                  ? "cursor-default font-medium text-white"
                  : "text-indigo-200/60 hover:text-white"
              }`}
            >
              {folder.name}
            </button>
          </div>
        );
      })}
    </nav>
  );
}
