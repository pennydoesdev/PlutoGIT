"use client";
import { useState, useEffect } from "react";
import { BookOpen, Lock, Globe, Star, GitFork, RefreshCw, ExternalLink, Loader2, Search, Filter } from "lucide-react";

interface Repo {
  id: number;
  name: string;
  fullName: string;
  owner: string;
  description: string | null;
  isPrivate: boolean;
  defaultBranch: string;
  url: string;
  language: string | null;
  stars: number;
  updatedAt: string;
}

const LANGUAGE_COLORS: Record<string, string> = {
  TypeScript: "bg-blue-400",
  JavaScript: "bg-yellow-400",
  Python: "bg-green-400",
  Go: "bg-cyan-400",
  Rust: "bg-orange-500",
  "C++": "bg-pink-500",
  Java: "bg-red-500",
  Ruby: "bg-red-400",
  PHP: "bg-purple-400",
  Swift: "bg-orange-400",
  Kotlin: "bg-purple-500",
  Dart: "bg-sky-400",
};

function timeAgo(date: string): string {
  const diff = Date.now() - new Date(date).getTime();
  const days = Math.floor(diff / 86_400_000);
  if (days === 0) return "today";
  if (days === 1) return "yesterday";
  if (days < 30) return `${days}d ago`;
  if (days < 365) return `${Math.floor(days / 30)}mo ago`;
  return `${Math.floor(days / 365)}y ago`;
}

export default function RepositoriesPage() {
  const [repos, setRepos] = useState<Repo[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<"all" | "public" | "private">("all");

  async function loadRepos() {
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/github/repos");
      const data = (await res.json()) as { success: boolean; data?: Repo[]; error?: string };
      if (data.success && data.data) {
        setRepos(data.data);
      } else {
        setError(data.error ?? "Failed to load repositories");
      }
    } catch {
      setError("Network error. Make sure GITHUB_TOKEN is configured.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadRepos();
  }, []);

  const filtered = repos.filter((r) => {
    const matchesSearch =
      r.name.toLowerCase().includes(search.toLowerCase()) ||
      (r.description ?? "").toLowerCase().includes(search.toLowerCase());
    const matchesFilter =
      filter === "all" || (filter === "private" ? r.isPrivate : !r.isPrivate);
    return matchesSearch && matchesFilter;
  });

  return (
    <div className="space-y-6 max-w-5xl">
      {/* Controls */}
      <div className="flex items-center gap-3 flex-wrap">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search repositories..."
            className="w-full bg-[#141722] border border-slate-800 rounded-lg pl-9 pr-3 py-2.5 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-pluto-500"
          />
        </div>
        <div className="flex items-center gap-1 bg-[#141722] border border-slate-800 rounded-lg p-1">
          {(["all", "public", "private"] as const).map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`px-3 py-1.5 rounded-md text-xs font-medium capitalize transition-all ${
                filter === f
                  ? "bg-pluto-600 text-white"
                  : "text-slate-400 hover:text-slate-200"
              }`}
            >
              {f === "all" && <Filter className="w-3 h-3 inline mr-1" />}
              {f === "public" && <Globe className="w-3 h-3 inline mr-1" />}
              {f === "private" && <Lock className="w-3 h-3 inline mr-1" />}
              {f}
            </button>
          ))}
        </div>
        <button
          onClick={loadRepos}
          disabled={loading}
          className="flex items-center gap-2 px-3 py-2.5 bg-[#141722] border border-slate-800 hover:border-slate-600 text-slate-300 rounded-lg text-sm transition-colors"
        >
          <RefreshCw className={`w-4 h-4 ${loading ? "animate-spin" : ""}`} />
          Refresh
        </button>
      </div>

      {/* Error */}
      {error && (
        <div className="bg-red-400/10 border border-red-400/20 rounded-xl p-4 text-sm text-red-400">
          {error}
          <br />
          <span className="text-xs text-red-300 mt-1 block">
            Make sure <code className="font-mono">GITHUB_TOKEN</code> is set in your <code className="font-mono">.env.local</code> file.
          </span>
        </div>
      )}

      {/* Loading */}
      {loading && repos.length === 0 && (
        <div className="flex items-center justify-center py-16">
          <Loader2 className="w-6 h-6 text-pluto-400 animate-spin" />
          <span className="ml-3 text-slate-400">Loading repositories...</span>
        </div>
      )}

      {/* Empty */}
      {!loading && repos.length === 0 && !error && (
        <div className="bg-[#141722] border border-dashed border-slate-700 rounded-xl p-12 text-center">
          <BookOpen className="w-10 h-10 text-slate-600 mx-auto mb-3" />
          <p className="text-slate-400 text-sm">No repositories found.</p>
          <p className="text-slate-500 text-xs mt-1">
            Configure your <code className="font-mono">GITHUB_TOKEN</code> to see your repositories.
          </p>
        </div>
      )}

      {/* Repo grid */}
      {filtered.length > 0 && (
        <>
          <p className="text-xs text-slate-500">{filtered.length} repositories</p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {filtered.map((repo) => (
              <div
                key={repo.id}
                className="bg-[#141722] border border-slate-800 hover:border-slate-700 rounded-xl p-5 flex flex-col gap-3 transition-all"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      {repo.isPrivate ? (
                        <Lock className="w-3.5 h-3.5 text-amber-400 flex-shrink-0" />
                      ) : (
                        <Globe className="w-3.5 h-3.5 text-emerald-400 flex-shrink-0" />
                      )}
                      <a
                        href={repo.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="font-semibold text-white text-sm hover:text-pluto-300 truncate transition-colors"
                      >
                        {repo.name}
                      </a>
                    </div>
                    <p className="text-xs text-slate-500 mt-0.5">{repo.owner}</p>
                  </div>
                  <a
                    href={repo.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-slate-600 hover:text-slate-300 flex-shrink-0 transition-colors"
                  >
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                </div>

                {repo.description && (
                  <p className="text-xs text-slate-400 leading-relaxed line-clamp-2">{repo.description}</p>
                )}

                <div className="flex items-center gap-4 text-xs text-slate-500 mt-auto pt-2 border-t border-slate-800">
                  {repo.language && (
                    <span className="flex items-center gap-1.5">
                      <span
                        className={`w-2 h-2 rounded-full ${LANGUAGE_COLORS[repo.language] ?? "bg-slate-500"}`}
                      />
                      {repo.language}
                    </span>
                  )}
                  <span className="flex items-center gap-1">
                    <Star className="w-3 h-3" />
                    {repo.stars}
                  </span>
                  <span className="flex items-center gap-1">
                    <GitFork className="w-3 h-3" />
                    {repo.defaultBranch}
                  </span>
                  <span className="ml-auto">{timeAgo(repo.updatedAt)}</span>
                </div>
              </div>
            ))}
          </div>
        </>
      )}

      {!loading && repos.length > 0 && filtered.length === 0 && (
        <div className="text-center py-8 text-slate-500 text-sm">
          No repositories match your search.
        </div>
      )}
    </div>
  );
}
