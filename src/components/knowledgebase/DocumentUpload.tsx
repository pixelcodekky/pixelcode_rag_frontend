import { useRef, useState } from "react";
import { useIngestText, useUploadFile } from "@/api/knowledgeBaseApi";
import { useAppDispatch } from "@/store/hooks";
import { toastShown } from "@/store/slices/uiSlice";
import { ApiError } from "@/api/types";

export function DocumentUpload() {
  const [mode, setMode] = useState<"file" | "text">("file");
  const [isDragging, setIsDragging] = useState(false);
  const [textContent, setTextContent] = useState("");
  const [textSourceName, setTextSourceName] = useState("");
  const fileInputRef = useRef<HTMLInputElement>(null);

  const upload = useUploadFile();
  const ingest = useIngestText();
  const dispatch = useAppDispatch();

  function reportError(err: unknown) {
    const message =
      err instanceof ApiError
        ? err.kind === "payload_too_large"
          ? "That file is larger than the server allows."
          : err.kind === "rate_limited"
          ? "Ingest rate limit hit — max 5 uploads per minute."
          : err.message
        : "Upload failed.";
    dispatch(toastShown(message, "error"));
  }

  function handleFiles(files: FileList | null) {
    const file = files?.[0];
    if (!file) return;
    upload.mutate(file, {
      onSuccess: (res) =>
        dispatch(
          toastShown(
            res.chunksAdded > 0
              ? `Ingested "${file.name}" — ${res.chunksAdded} chunk${res.chunksAdded === 1 ? "" : "s"} added.`
              : `"${file.name}" was already fully indexed.`,
            "success"
          )
        ),
      onError: reportError,
    });
  }

  function handleTextSubmit() {
    if (!textContent.trim() || !textSourceName.trim()) return;
    ingest.mutate(
      { content: textContent, sourceName: textSourceName },
      {
        onSuccess: (res) => {
          dispatch(toastShown(`Ingested "${textSourceName}" — ${res.chunksAdded} chunks added.`, "success"));
          setTextContent("");
          setTextSourceName("");
        },
        onError: reportError,
      }
    );
  }

  const isBusy = upload.isPending || ingest.isPending;

  return (
    <div className="space-y-2.5">
      <div className="flex bg-bg-raised rounded-lg p-0.5 text-xs">
        <button
          onClick={() => setMode("file")}
          className={`flex-1 rounded-md py-1.5 transition-colors ${
            mode === "file" ? "bg-bg-overlay text-ink" : "text-ink-muted hover:text-ink"
          }`}
        >
          File
        </button>
        <button
          onClick={() => setMode("text")}
          className={`flex-1 rounded-md py-1.5 transition-colors ${
            mode === "text" ? "bg-bg-overlay text-ink" : "text-ink-muted hover:text-ink"
          }`}
        >
          Raw text
        </button>
      </div>

      {mode === "file" ? (
        <div
          onDragOver={(e) => {
            e.preventDefault();
            setIsDragging(true);
          }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={(e) => {
            e.preventDefault();
            setIsDragging(false);
            handleFiles(e.dataTransfer.files);
          }}
          onClick={() => fileInputRef.current?.click()}
          className={`cursor-pointer rounded-lg border border-dashed px-3 py-5 text-center transition-colors ${
            isDragging ? "border-beacon bg-beacon/5" : "border-border hover:border-ink-faint"
          }`}
        >
          <input
            ref={fileInputRef}
            type="file"
            className="hidden"
            onChange={(e) => handleFiles(e.target.files)}
          />
          <p className="text-xs text-ink-muted">
            {isBusy ? "Uploading…" : "Drop a file, or click to browse"}
          </p>
        </div>
      ) : (
        <div className="space-y-2">
          <input
            value={textSourceName}
            onChange={(e) => setTextSourceName(e.target.value)}
            placeholder="Source name (e.g. return-policy.txt)"
            className="w-full bg-bg-raised border border-border rounded-lg px-2.5 py-2 text-xs text-ink placeholder:text-ink-faint focus:border-beacon/50 outline-none"
          />
          <textarea
            value={textContent}
            onChange={(e) => setTextContent(e.target.value)}
            placeholder="Paste text to ingest…"
            rows={4}
            className="w-full bg-bg-raised border border-border rounded-lg px-2.5 py-2 text-xs text-ink placeholder:text-ink-faint focus:border-beacon/50 outline-none resize-none"
          />
          <button
            onClick={handleTextSubmit}
            disabled={isBusy || !textContent.trim() || !textSourceName.trim()}
            className="w-full bg-beacon hover:bg-beacon/90 disabled:bg-bg-overlay disabled:text-ink-faint disabled:cursor-not-allowed text-bg text-xs font-medium rounded-lg py-2 transition-colors"
          >
            {isBusy ? "Ingesting…" : "Ingest text"}
          </button>
        </div>
      )}
    </div>
  );
}
