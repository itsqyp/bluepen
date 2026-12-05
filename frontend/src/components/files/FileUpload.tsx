import { useRef, useState } from "react";
import { FileUp, X } from "lucide-react";
import { uploadFile } from "../../services/fileService";

interface FileUploadProps {
  folderId: string | null;
  onClose: () => void;
  onUploaded: () => void;
}

export default function FileUpload({
  folderId,
  onClose,
  onUploaded,
}: FileUploadProps) {
  const inputRef = useRef<HTMLInputElement>(null);

  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!selectedFile) {
      setError("Please select a file.");
      return;
    }

    try {
      setIsUploading(true);
      setError(null);

      await uploadFile(selectedFile, folderId);

      onUploaded();
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to upload file.");
    } finally {
      setIsUploading(false);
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
            <FileUp className="text-indigo-300" size={22} />
            <h3 className="text-lg font-semibold text-white">Upload File</h3>
          </div>

          <button type="button" onClick={onClose}>
            <X size={20} className="text-indigo-200/50 hover:text-white" />
          </button>
        </div>

        <input
          ref={inputRef}
          type="file"
          onChange={(event) => {
            setSelectedFile(event.target.files?.[0] ?? null);
            setError(null);
          }}
          className="hidden"
        />

        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          className="flex min-h-32 w-full flex-col items-center justify-center rounded-xl border border-dashed border-indigo-300/25 bg-indigo-500/5 p-5 text-center transition hover:border-indigo-300/50"
        >
          <FileUp size={26} className="mb-3 text-indigo-300" />

          <span className="text-sm font-medium text-white">
            {selectedFile ? selectedFile.name : "Choose a file"}
          </span>

          <span className="mt-1 text-xs text-indigo-200/40">
            {selectedFile
              ? `${(selectedFile.size / 1024 / 1024).toFixed(2)} MB`
              : "Select a file from your device"}
          </span>
        </button>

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
            disabled={isUploading || !selectedFile}
            className="rounded-lg bg-indigo-500 px-5 py-2 text-sm font-medium text-white transition hover:bg-indigo-400 disabled:opacity-50"
          >
            {isUploading ? "Uploading..." : "Upload"}
          </button>
        </div>
      </form>
    </div>
  );
}
