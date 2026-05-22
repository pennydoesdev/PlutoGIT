"use client";
import { useState, useRef, useCallback } from "react";
import { Upload, X, FileText, CheckCircle2, AlertCircle, Loader2, GitCommit, Plus } from "lucide-react";

interface FileToUpload {
  id: string;
  localName: string;
  repoPath: string;
  content: string;
  size: number;
  status: "pending" | "uploading" | "done" | "error";
  error?: string;
}

export default function BulkUploadPage() {
  const [files, setFiles] = useState<FileToUpload[]>([]);
  const [owner, setOwner] = useState("");
  const [repo, setRepo] = useState("");
  const [branch, setBranch] = useState("");
  const [message, setMessage] = useState("");
  const [uploading, setUploading] = useState(false);
  const [result, setResult] = useState<{ sha: string; url: string; branch: string } | null>(null);
  const [globalError, setGlobalError] = useState("");
  const [dragging, setDragging] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  function readFileAsText(file: File): Promise<string> {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result as string);
      reader.onerror = () => reject(new Error("Failed to read file"));
      reader.readAsText(file);
    });
  }

  async function addFiles(rawFiles: FileList | File[]) {
    const arr = Array.from(rawFiles);
    const newEntries: FileToUpload[] = await Promise.all(
      arr.map(async (f) => {
        try {
          const content = await readFileAsText(f);
          return {
            id: crypto.randomUUID(),
            localName: f.name,
            repoPath: f.name,
            content,
            size: f.size,
            status: "pending" as const,
          };
        } catch {
          return {
            id: crypto.randomUUID(),
            localName: f.name,
            repoPath: f.name,
            content: "",
            size: f.size,
            status: "error" as const,
            error: "Could not read file",
          };
        }
      })
    );
    setFiles((prev) => [...prev, ...newEntries]);
  }

  function handleDrop(e: React.DragEvent) {
    e.preventDefault();
    setDragging(false);
    if (e.dataTransfer.files.length > 0) addFiles(e.dataTransfer.files);
  }

  function updatePath(id: string, path: string) {
    setFiles((prev) => prev.map((f) => (f.id === id ? { ...f, repoPath: path } : f)));
  }

  function removeFile(id: string) {
    setFiles((prev) => prev.filter((f) => f.id !== id));
  }

  const addManualFile = useCallback(() => {
    setFiles((prev) => [
      ...prev,
      {
        id: crypto.randomUUID(),
        localName: "new-file.txt",
        repoPath: "new-file.txt",
        content: "",
        size: 0,
        status: "pending",
      },
    ]);
  }, []);

  function updateContent(id: string, content: string) {
    setFiles((prev) => prev.map((f) => (f.id === id ? { ...f, content, size: content.length } : f)));
  }

  async function pushAll() {
    if (!owner || !repo) {
      setGlobalError("Please enter owner and repository name.");
      return;
    }
    if (!message) {
      setGlobalError("Please enter a commit message.");
      return;
    }
    if (files.length === 0) {
      setGlobalError("No files to upload.");
      return;
    }

    setGlobalError("");
    setResult(null);
    setUploading(true);

    // Mark all as uploading
    setFiles((prev) => prev.map((f) => ({ ...f, status: "uploading" })));

    try {
      const payload = {
        owner,
        repo,
        branch: branch || undefined,
        message,
        files: files.map((f) => ({ path: f.repoPath, content: f.content })),
      };

      const res = await fetch("/api/github/push", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = (await res.json()) as {
        success: boolean;
        data?: { sha: string; url: string; branch: string };
        error?: string;
      };

      if (data.success && data.data) {
        setFiles((prev) => prev.map((f) => ({ ...f, status: "done" })));
        setResult(data.data);
      } else {
        setFiles((prev) => prev.map((f) => ({ ...f, status: "error", error: data.error })));
        setGlobalError(data.error ?? "Upload failed");
      }
    } catch (err: unknown) {
      setFiles((prev) => prev.map((f) => ({ ...f, status: "error", error: "Network error" })));
      setGlobalError((err as Error).message);
    } finally {
      setUploading(false);
    }
  }

  const totalSize = files.reduce((acc, f) => acc + f.size, 0);

  return (
    <div className="space-y-6 max-w-4xl">
      {/* Target config */}
      <div className="bg-[#141722] border border-slate-800 rounded-xl p-6">
        <h2 className="font-semibold text-white mb-5 flex items-center gap-2">
          <GitCommit className="w-4 h-4 text-pluto-400" />
          Push Target
        </h2>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-medium text-slate-400 mb-1.5">Owner / Organization *</label>
            <input
              value={owner}
              onChange={(e) => setOwner(e.target.value)}
              placeholder="github-username or org-name"
              className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2.5 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-pluto-500"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-400 mb-1.5">Repository *</label>
            <input
              value={repo}
              onChange={(e) => setRepo(e.target.value)}
              placeholder="repository-name"
              className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2.5 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-pluto-500"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-400 mb-1.5">
              Branch <span className="text-slate-600">(optional — defaults to main)</span>
            </label>
            <input
              value={branch}
              onChange={(e) => setBranch(e.target.value)}
              placeholder="main"
              className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2.5 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-pluto-500"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-400 mb-1.5">Commit Message *</label>
            <input
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="feat: add files via PlutoGIT"
              className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2.5 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-pluto-500"
            />
          </div>
        </div>
      </div>

      {/* Drop zone */}
      <div
        onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
        onDragLeave={() => setDragging(false)}
        onDrop={handleDrop}
        onClick={() => fileInputRef.current?.click()}
        className={`border-2 border-dashed rounded-xl p-10 text-center cursor-pointer transition-all ${
          dragging
            ? "border-pluto-500 bg-pluto-500/5"
            : "border-slate-700 hover:border-pluto-600 bg-[#141722]"
        }`}
      >
        <Upload className={`w-8 h-8 mx-auto mb-3 ${dragging ? "text-pluto-400" : "text-slate-500"}`} />
        <p className="text-sm font-medium text-slate-300">Drop files here or click to browse</p>
        <p className="text-xs text-slate-500 mt-1">All file types supported. Text files are pushed as UTF-8.</p>
        <input
          ref={fileInputRef}
          type="file"
          multiple
          className="hidden"
          onChange={(e) => e.target.files && addFiles(e.target.files)}
        />
      </div>

      {/* File list */}
      {files.length > 0 && (
        <div className="bg-[#141722] border border-slate-800 rounded-xl overflow-hidden">
          <div className="flex items-center justify-between px-5 py-3 border-b border-slate-800">
            <span className="text-sm font-medium text-slate-300">
              {files.length} file{files.length > 1 ? "s" : ""} • {(totalSize / 1024).toFixed(1)} KB
            </span>
            <button
              onClick={addManualFile}
              className="flex items-center gap-1.5 text-xs text-pluto-400 hover:text-pluto-300 transition-colors"
            >
              <Plus className="w-3.5 h-3.5" /> Add blank file
            </button>
          </div>

          <div className="divide-y divide-slate-800">
            {files.map((f) => (
              <div key={f.id} className="px-5 py-3 flex items-center gap-3">
                {f.status === "done" ? (
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 flex-shrink-0" />
                ) : f.status === "error" ? (
                  <AlertCircle className="w-4 h-4 text-red-400 flex-shrink-0" />
                ) : f.status === "uploading" ? (
                  <Loader2 className="w-4 h-4 text-pluto-400 animate-spin flex-shrink-0" />
                ) : (
                  <FileText className="w-4 h-4 text-slate-400 flex-shrink-0" />
                )}
                <div className="flex-1 min-w-0 grid grid-cols-2 gap-3">
                  <div>
                    <p className="text-xs text-slate-500 mb-1">Repository path</p>
                    <input
                      value={f.repoPath}
                      onChange={(e) => updatePath(f.id, e.target.value)}
                      className="w-full bg-slate-900 border border-slate-700 rounded px-2 py-1.5 text-xs text-white font-mono focus:outline-none focus:border-pluto-500"
                    />
                  </div>
                  <div>
                    <p className="text-xs text-slate-500 mb-1">Preview / edit content</p>
                    <textarea
                      value={f.content}
                      onChange={(e) => updateContent(f.id, e.target.value)}
                      rows={2}
                      className="w-full bg-slate-900 border border-slate-700 rounded px-2 py-1.5 text-xs text-white font-mono resize-none focus:outline-none focus:border-pluto-500"
                    />
                  </div>
                </div>
                {f.error && <p className="text-xs text-red-400">{f.error}</p>}
                <button
                  onClick={() => removeFile(f.id)}
                  className="w-7 h-7 rounded border border-slate-700 flex items-center justify-center text-slate-500 hover:text-red-400 hover:border-red-400/30 transition-all flex-shrink-0"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Errors and Result */}
      {globalError && (
        <div className="flex items-center gap-2 text-sm text-red-400 bg-red-400/10 border border-red-400/20 rounded-xl px-4 py-3">
          <AlertCircle className="w-4 h-4 flex-shrink-0" />
          {globalError}
        </div>
      )}

      {result && (
        <div className="bg-emerald-400/10 border border-emerald-400/20 rounded-xl p-4">
          <div className="flex items-center gap-2 text-emerald-400 font-medium text-sm mb-2">
            <CheckCircle2 className="w-4 h-4" />
            Successfully pushed {files.length} file{files.length > 1 ? "s" : ""}!
          </div>
          <div className="text-xs text-slate-400 space-y-1">
            <p>Branch: <code className="text-white font-mono">{result.branch}</code></p>
            <p>
              Commit:{" "}
              <a
                href={result.url}
                target="_blank"
                rel="noopener noreferrer"
                className="text-pluto-400 hover:text-pluto-300 font-mono"
              >
                {result.sha.slice(0, 12)}
              </a>
            </p>
          </div>
        </div>
      )}

      {/* Push button */}
      <button
        onClick={pushAll}
        disabled={uploading || files.length === 0}
        className="flex items-center gap-2 px-6 py-3 bg-pluto-600 hover:bg-pluto-500 disabled:opacity-50 text-white rounded-xl text-sm font-semibold transition-colors"
      >
        {uploading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Upload className="w-4 h-4" />}
        {uploading ? `Pushing ${files.length} file${files.length > 1 ? "s" : ""}…` : `Push ${files.length || ""} File${files.length !== 1 ? "s" : ""} to GitHub`}
      </button>
    </div>
  );
}
