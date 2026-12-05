import { useState } from "react";
import { FolderPlus, X } from "lucide-react";
import { createFolder } from "../../services/fileService";

interface FolderFormProps {
  parentId: string | null;
  onClose: () => void;
  onCreated: () => void;
}

export default function FolderForm({
  parentId,
  onClose,
  onCreated,
}: FolderFormProps) {
  const [name, setName] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!name.trim()) {
      setError("Please enter a folder name.");
      return;
    }

    try {
      setIsSubmitting(true);
      setError(null);

      await createFolder({
        name: name.trim(),
        parent_id: parentId,
      });

      onCreated();
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to create folder.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm">
      <form
        onSubmit={(event) => void handleSubmit(event)}
        className="w-full max-w-md rounded-2xl border border-indigo-300/20 bg-[#090b24] p-6 shadow-2xl"
      >
        <div className="mb-5 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <FolderPlus className="text-indigo-300" size={22} />
            <h3 className="text-lg font-semibold text-white">Create Folder</h3>
          </div>

          <button type="button" onClick={onClose}>
            <X size={20} className="text-indigo-200/50 hover:text-white" />
          </button>
        </div>

        <input
          autoFocus
          value={name}
          onChange={(event) => setName(event.target.value)}
          placeholder="Enter folder name"
          maxLength={255}
          className="w-full rounded-xl border border-indigo-300/15 bg-indigo-950/40 px-4 py-3 text-sm text-white outline-none focus:border-indigo-400/50"
        />

        {error && <p className="mt-3 text-sm text-red-300">{error}</p>}

        <div className="mt-6 flex justify-end gap-3">
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg px-4 py-2 text-sm text-indigo-200/60 hover:text-white"
          >
            Cancel
          </button>

          <button
            type="submit"
            disabled={isSubmitting}
            className="rounded-lg bg-indigo-500 px-5 py-2 text-sm font-medium text-white transition hover:bg-indigo-400 disabled:opacity-50"
          >
            {isSubmitting ? "Creating..." : "Create Folder"}
          </button>
        </div>
      </form>
    </div>
  );
}
