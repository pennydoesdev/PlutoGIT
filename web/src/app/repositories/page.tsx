"use client";
import { useState, useEffect, useCallback } from "react";
import { useSession } from "next-auth/react";
import Image from "next/image";
import {
  BookOpen, Lock, Globe, Star, GitFork, RefreshCw, ExternalLink,
  Loader2, Search, Plus, X, ChevronDown, CheckCircle2, AlertCircle,
  User, Building2,
} from "lucide-react";

// ── Types ─────────────────────────────────────────────────────────────────────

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
  forks: number;
  updatedAt: string;
  isOrg: boolean;
}

interface Org {
  login: string;
  name: string | null;
  avatarUrl: string;
  description: string | null;
}

// ── Constants ─────────────────────────────────────────────────────────────────

const LANGUAGE_COLORS: Record<string, string> = {
  TypeScript: "bg-blue-400", JavaScript: "bg-yellow-400", Python: "bg-green-400",
  Go: "bg-cyan-400", Rust: "bg-orange-500", "C++": "bg-pink-500",
  Java: "bg-red-500", Ruby: "bg-red-400", PHP: "bg-purple-400",
  Swift: "bg-orange-400", Kotlin: "bg-purple-500", Dart: "bg-sky-400",
  Shell: "bg-emerald-500", CSS: "bg-blue-500", HTML: "bg-orange-600",
};

const GITIGNORE_TEMPLATES = [
  "Node", "Python", "Go", "Rust", "Java", "Ruby", "Swift",
  "Kotlin", "C++", "C#", "PHP", "R", "Terraform", "Unity",
];

const LICENSE_TEMPLATES = [
  { value: "mit", label: "MIT" },
  { value: "apache-2.0", label: "Apache 2.0" },
  { value: "gpl-3.0", label: "GPL 3.0" },
  { value: "bsd-2-clause", label: "BSD 2-Clause" },
  { value: "bsd-3-clause", label: "BSD 3-Clause" },
  { value: "lgpl-3.0", label: "LGPL 3.0" },
  { value: "mpl-2.0", label: "MPL 2.0" },
  { value: "agpl-3.0", label: "AGPL 3.0" },
  { value: "unlicense", label: "Unlicense" },
];

function timeAgo(date: string): string {
  const diff = Date.now() - new Date(date).getTime();
  const days = Math.floor(diff / 86_400_000);
  if (days === 0) return "today";
  if (days === 1) return "yesterday";
  if (days < 30) return `${days}d ago`;
  if (days < 365) return `${Math.floor(days / 30)}mo ago`;
  return `${Math.floor(days / 365)}y ago`;
}

// ── Create Repository Modal ───────────────────────────────────────────────────

interface CreateRepoModalProps {
  open: boolean;
  onClose: () => void;
  orgs: Org[];
  userLogin: string;
  userAvatarUrl: string;
  defaultOwner: string;
  onCreated: (repo: Repo) => void;
}

function CreateRepoModal({
  open, onClose, orgs, userLogin, userAvatarUrl, defaultOwner, onCreated,
}: CreateRepoModalProps) {
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [owner, setOwner] = useState(defaultOwner);
  const [isPrivate, setIsPrivate] = useState(false);
  const [autoInit, setAutoInit] = useState(true);
  const [gitignore, setGitignore] = useState("");
  const [license, setLicense] = useState("");
  const [ownerOpen, setOwnerOpen] = useState(false);
  const [creating, setCreating] = useState(false);
  const [error, setError] = useState("");
  const [nameError, setNameError] = useState("");

  // Sync default owner when it changes externally
  useEffect(() => { setOwner(defaultOwner); }, [defaultOwner]);

  function validateName(value: string) {
    if (!value) { setNameError("Repository name is required."); return false; }
    if (!/^[a-zA-Z0-9._-]+$/.test(value)) {
      setNameError("Only letters, numbers, hyphens, underscores, and periods allowed.");
      return false;
    }
    setNameError("");
    return true;
  }

  async function handleCreate() {
    if (!validateName(name)) return;
    setCreating(true);
    setError("");
    try {
      const res = await fetch("/api/github/repos", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          description: description || undefined,
          isPrivate,
          org: owner !== userLogin ? owner : undefined,
          autoInit,
          gitignoreTemplate: gitignore || undefined,
          licenseTemplate: license || undefined,
        }),
      });
      const data = (await res.json()) as { success: boolean; data?: Repo; error?: string };
      if (data.success && data.data) {
        onCreated(data.data);
        // Reset
        setName(""); setDescription(""); setIsPrivate(false);
        setAutoInit(true); setGitignore(""); setLicense(""); setError("");
        onClose();
      } else {
        setError(data.error ?? "Failed to create repository.");
      }
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setCreating(false);
    }
  }

  const selectedOrgObj = orgs.find((o) => o.login === owner);
  const ownerLabel = owner === userLogin ? `${userLogin} (you)` : (selectedOrgObj?.name ?? owner);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-end">
      {/* Backdrop */}
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose} />

      {/* Panel */}
      <div className="relative w-full max-w-md h-full bg-[#141722] border-l border-slate-800 overflow-y-auto shadow-2xl flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-5 border-b border-slate-800 flex-shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-pluto-600/20 border border-pluto-600/30 flex items-center justify-center">
              <Plus className="w-4 h-4 text-pluto-400" />
            </div>
            <h2 className="font-semibold text-white">New Repository</h2>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-lg flex items-center justify-center text-slate-400 hover:text-white hover:bg-slate-800 transition-all"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="flex-1 px-6 py-5 space-y-5 overflow-y-auto">
          {/* Owner */}
          <div>
            <label className="block text-xs font-medium text-slate-400 mb-1.5">Owner</label>
            <div className="relative">
              <button
                onClick={() => setOwnerOpen((v) => !v)}
                className="w-full flex items-center gap-3 px-3 py-2.5 bg-slate-900 border border-slate-700 rounded-lg text-sm text-white hover:border-pluto-500 transition-colors"
              >
                {owner === userLogin ? (
                  userAvatarUrl ? (
                    <Image src={userAvatarUrl} alt={userLogin} width={20} height={20} className="rounded-full w-5 h-5" />
                  ) : (
                    <User className="w-5 h-5 text-slate-400" />
                  )
                ) : (
                  selectedOrgObj?.avatarUrl ? (
                    <Image src={selectedOrgObj.avatarUrl} alt={owner} width={20} height={20} className="rounded-full w-5 h-5" />
                  ) : (
                    <Building2 className="w-5 h-5 text-slate-400" />
                  )
                )}
                <span className="flex-1 text-left">{ownerLabel}</span>
                <ChevronDown className={`w-4 h-4 text-slate-400 transition-transform ${ownerOpen ? "rotate-180" : ""}`} />
              </button>

              {ownerOpen && (
                <div className="absolute top-full left-0 right-0 mt-1 bg-[#1a1f2e] border border-slate-700 rounded-xl shadow-xl z-10 overflow-hidden">
                  {/* Personal account */}
                  <button
                    onClick={() => { setOwner(userLogin); setOwnerOpen(false); }}
                    className={`w-full flex items-center gap-3 px-4 py-3 text-sm hover:bg-slate-800 transition-colors ${owner === userLogin ? "text-white" : "text-slate-300"}`}
                  >
                    {userAvatarUrl ? (
                      <Image src={userAvatarUrl} alt={userLogin} width={24} height={24} className="rounded-full w-6 h-6" />
                    ) : (
                      <User className="w-6 h-6 text-slate-400" />
                    )}
                    <div className="text-left">
                      <p className="font-medium">{userLogin}</p>
                      <p className="text-xs text-slate-500">Personal account</p>
                    </div>
                    {owner === userLogin && <CheckCircle2 className="w-4 h-4 text-pluto-400 ml-auto" />}
                  </button>

                  {orgs.length > 0 && (
                    <>
                      <div className="border-t border-slate-800 mx-4" />
                      {orgs.map((org) => (
                        <button
                          key={org.login}
                          onClick={() => { setOwner(org.login); setOwnerOpen(false); }}
                          className={`w-full flex items-center gap-3 px-4 py-3 text-sm hover:bg-slate-800 transition-colors ${owner === org.login ? "text-white" : "text-slate-300"}`}
                        >
                          {org.avatarUrl ? (
                            <Image src={org.avatarUrl} alt={org.login} width={24} height={24} className="rounded-full w-6 h-6" />
                          ) : (
                            <Building2 className="w-6 h-6 text-slate-400" />
                          )}
                          <div className="text-left">
                            <p className="font-medium">{org.name ?? org.login}</p>
                            <p className="text-xs text-slate-500">@{org.login}</p>
                          </div>
                          {owner === org.login && <CheckCircle2 className="w-4 h-4 text-pluto-400 ml-auto" />}
                        </button>
                      ))}
                    </>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* Name */}
          <div>
            <label className="block text-xs font-medium text-slate-400 mb-1.5">
              Repository name <span className="text-red-400">*</span>
            </label>
            <input
              value={name}
              onChange={(e) => { setName(e.target.value); if (nameError) validateName(e.target.value); }}
              onBlur={() => validateName(name)}
              placeholder="my-awesome-project"
              className={`w-full bg-slate-900 border rounded-lg px-3 py-2.5 text-sm text-white placeholder-slate-500 focus:outline-none transition-colors ${
                nameError ? "border-red-500 focus:border-red-400" : "border-slate-700 focus:border-pluto-500"
              }`}
            />
            {nameError && (
              <p className="text-xs text-red-400 mt-1 flex items-center gap-1">
                <AlertCircle className="w-3 h-3" /> {nameError}
              </p>
            )}
            {name && !nameError && (
              <p className="text-xs text-slate-500 mt-1">
                {owner}/{name}
              </p>
            )}
          </div>

          {/* Description */}
          <div>
            <label className="block text-xs font-medium text-slate-400 mb-1.5">
              Description <span className="text-slate-600">(optional)</span>
            </label>
            <input
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="What's this project about?"
              className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2.5 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-pluto-500"
            />
          </div>

          {/* Visibility */}
          <div>
            <label className="block text-xs font-medium text-slate-400 mb-2">Visibility</label>
            <div className="grid grid-cols-2 gap-2">
              {[
                { value: false, label: "Public", icon: Globe, desc: "Anyone can see this repository" },
                { value: true, label: "Private", icon: Lock, desc: "Only you and collaborators" },
              ].map(({ value, label, icon: Icon, desc }) => (
                <button
                  key={label}
                  onClick={() => setIsPrivate(value)}
                  className={`flex flex-col items-start gap-1.5 p-3 rounded-lg border text-left transition-all ${
                    isPrivate === value
                      ? "border-pluto-500 bg-pluto-500/10"
                      : "border-slate-700 bg-slate-900/50 hover:border-slate-600"
                  }`}
                >
                  <div className="flex items-center gap-2">
                    <Icon className={`w-3.5 h-3.5 ${isPrivate === value ? "text-pluto-400" : "text-slate-400"}`} />
                    <span className={`text-sm font-medium ${isPrivate === value ? "text-white" : "text-slate-300"}`}>{label}</span>
                  </div>
                  <p className="text-xs text-slate-500">{desc}</p>
                </button>
              ))}
            </div>
          </div>

          {/* Initialize */}
          <div className="space-y-3">
            <label className="block text-xs font-medium text-slate-400">Initialize repository</label>
            <label className="flex items-start gap-3 cursor-pointer">
              <input
                type="checkbox"
                checked={autoInit}
                onChange={(e) => setAutoInit(e.target.checked)}
                className="mt-0.5 accent-pluto-500"
              />
              <div>
                <p className="text-sm text-slate-200">Add a README file</p>
                <p className="text-xs text-slate-500 mt-0.5">
                  Recommended — required for bulk push to work immediately.
                </p>
              </div>
            </label>
          </div>

          {/* .gitignore */}
          <div>
            <label className="block text-xs font-medium text-slate-400 mb-1.5">
              .gitignore template <span className="text-slate-600">(optional)</span>
            </label>
            <select
              value={gitignore}
              onChange={(e) => setGitignore(e.target.value)}
              className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2.5 text-sm text-white focus:outline-none focus:border-pluto-500"
            >
              <option value="">None</option>
              {GITIGNORE_TEMPLATES.map((t) => (
                <option key={t} value={t}>{t}</option>
              ))}
            </select>
          </div>

          {/* License */}
          <div>
            <label className="block text-xs font-medium text-slate-400 mb-1.5">
              License <span className="text-slate-600">(optional)</span>
            </label>
            <select
              value={license}
              onChange={(e) => setLicense(e.target.value)}
              className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2.5 text-sm text-white focus:outline-none focus:border-pluto-500"
            >
              <option value="">None</option>
              {LICENSE_TEMPLATES.map((l) => (
                <option key={l.value} value={l.value}>{l.label}</option>
              ))}
            </select>
          </div>

          {error && (
            <div className="flex items-start gap-2 text-sm text-red-400 bg-red-400/10 border border-red-400/20 rounded-lg px-3 py-2.5">
              <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5" />
              {error}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-6 py-4 border-t border-slate-800 flex items-center gap-3 flex-shrink-0">
          <button
            onClick={handleCreate}
            disabled={creating || !name.trim()}
            className="flex-1 flex items-center justify-center gap-2 px-4 py-2.5 bg-pluto-600 hover:bg-pluto-500 disabled:opacity-50 text-white rounded-lg text-sm font-medium transition-colors"
          >
            {creating ? <Loader2 className="w-4 h-4 animate-spin" /> : <Plus className="w-4 h-4" />}
            {creating ? "Creating…" : "Create repository"}
          </button>
          <button
            onClick={onClose}
            className="px-4 py-2.5 border border-slate-700 hover:border-slate-500 text-slate-300 hover:text-white rounded-lg text-sm transition-colors"
          >
            Cancel
          </button>
        </div>
      </div>
    </div>
  );
}

// ── Org/Owner Switcher ────────────────────────────────────────────────────────

interface OwnerTab {
  key: string;           // "personal" | org login
  label: string;
  avatarUrl: string | null;
  isOrg: boolean;
}

// ── Main Page ─────────────────────────────────────────────────────────────────

export default function RepositoriesPage() {
  const { data: session } = useSession();

  const [repos, setRepos] = useState<Repo[]>([]);
  const [orgs, setOrgs] = useState<Org[]>([]);
  const [activeOwner, setActiveOwner] = useState<string>("personal");
  const [search, setSearch] = useState("");
  const [visFilter, setVisFilter] = useState<"all" | "public" | "private">("all");
  const [loading, setLoading] = useState(false);
  const [orgsLoading, setOrgsLoading] = useState(true);
  const [error, setError] = useState("");
  const [modalOpen, setModalOpen] = useState(false);

  const userLogin = session?.user?.login ?? "";
  const userAvatarUrl = session?.user?.image ?? "";

  // Load orgs once on mount
  useEffect(() => {
    async function loadOrgs() {
      setOrgsLoading(true);
      try {
        const res = await fetch("/api/github/orgs");
        const data = (await res.json()) as { success: boolean; data?: Org[] };
        if (data.success && data.data) setOrgs(data.data);
      } catch { /* ignore */ }
      finally { setOrgsLoading(false); }
    }
    loadOrgs();
  }, []);

  const loadRepos = useCallback(async (owner: string) => {
    setLoading(true);
    setError("");
    setRepos([]);
    try {
      const url = owner === "personal"
        ? "/api/github/repos"
        : `/api/github/repos?owner=${encodeURIComponent(owner)}`;
      const res = await fetch(url);
      const data = (await res.json()) as { success: boolean; data?: Repo[]; error?: string };
      if (data.success && data.data) {
        // For "personal" tab, filter to only repos owned by the user
        const filtered = owner === "personal"
          ? data.data.filter((r) => !r.isOrg)
          : data.data;
        setRepos(filtered);
      } else {
        setError(data.error ?? "Failed to load repositories.");
      }
    } catch {
      setError("Network error.");
    } finally {
      setLoading(false);
    }
  }, []);

  // Load repos whenever active owner changes
  useEffect(() => { loadRepos(activeOwner); }, [activeOwner, loadRepos]);

  function handleOwnerSwitch(key: string) {
    setActiveOwner(key);
    setSearch("");
    setVisFilter("all");
  }

  function handleCreated(repo: Repo) {
    // Optimistically add to list if it belongs to the current tab
    const targetOwner = repo.isOrg ? repo.owner : "personal";
    if (targetOwner === activeOwner || activeOwner === "personal" && !repo.isOrg) {
      setRepos((prev) => [repo, ...prev]);
    }
  }

  // Build owner tabs: Personal + one per org
  const ownerTabs: OwnerTab[] = [
    { key: "personal", label: userLogin || "Personal", avatarUrl: userAvatarUrl, isOrg: false },
    ...orgs.map((o) => ({
      key: o.login,
      label: o.name ?? o.login,
      avatarUrl: o.avatarUrl,
      isOrg: true,
    })),
  ];

  const activeOrg = orgs.find((o) => o.login === activeOwner);
  const defaultOwnerForModal = activeOwner === "personal" ? userLogin : activeOwner;

  const filtered = repos.filter((r) => {
    const matchesSearch =
      r.name.toLowerCase().includes(search.toLowerCase()) ||
      (r.description ?? "").toLowerCase().includes(search.toLowerCase());
    const matchesVis =
      visFilter === "all" || (visFilter === "private" ? r.isPrivate : !r.isPrivate);
    return matchesSearch && matchesVis;
  });

  return (
    <div className="space-y-6 max-w-5xl">
      {/* Owner switcher + New Repo button */}
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div className="flex items-center gap-1 overflow-x-auto pb-1">
          {ownerTabs.map((tab) => (
            <button
              key={tab.key}
              onClick={() => handleOwnerSwitch(tab.key)}
              className={`flex items-center gap-2 px-3 py-2 rounded-lg text-sm whitespace-nowrap transition-all flex-shrink-0 ${
                activeOwner === tab.key
                  ? "bg-pluto-600/20 text-pluto-300 border border-pluto-600/40"
                  : "text-slate-400 hover:text-slate-200 hover:bg-slate-800/50 border border-transparent"
              }`}
            >
              {tab.avatarUrl ? (
                <Image
                  src={tab.avatarUrl}
                  alt={tab.label}
                  width={20}
                  height={20}
                  className="rounded-full w-5 h-5 flex-shrink-0"
                />
              ) : tab.isOrg ? (
                <Building2 className="w-4 h-4 flex-shrink-0" />
              ) : (
                <User className="w-4 h-4 flex-shrink-0" />
              )}
              {tab.label}
            </button>
          ))}
          {orgsLoading && (
            <Loader2 className="w-4 h-4 text-slate-500 animate-spin ml-1 flex-shrink-0" />
          )}
        </div>

        <button
          onClick={() => setModalOpen(true)}
          className="flex items-center gap-2 px-4 py-2 bg-pluto-600 hover:bg-pluto-500 text-white rounded-lg text-sm font-medium transition-colors flex-shrink-0"
        >
          <Plus className="w-4 h-4" />
          New Repository
        </button>
      </div>

      {/* Active org description */}
      {activeOwner !== "personal" && activeOrg?.description && (
        <p className="text-sm text-slate-400">{activeOrg.description}</p>
      )}

      {/* Search + filter + refresh */}
      <div className="flex items-center gap-3 flex-wrap">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search repositories…"
            className="w-full bg-[#141722] border border-slate-800 rounded-lg pl-9 pr-3 py-2.5 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-pluto-500"
          />
        </div>
        <div className="flex items-center gap-1 bg-[#141722] border border-slate-800 rounded-lg p-1">
          {(["all", "public", "private"] as const).map((f) => (
            <button
              key={f}
              onClick={() => setVisFilter(f)}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium capitalize transition-all ${
                visFilter === f ? "bg-pluto-600 text-white" : "text-slate-400 hover:text-slate-200"
              }`}
            >
              {f === "public" && <Globe className="w-3 h-3" />}
              {f === "private" && <Lock className="w-3 h-3" />}
              {f}
            </button>
          ))}
        </div>
        <button
          onClick={() => loadRepos(activeOwner)}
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
        </div>
      )}

      {/* Loading spinner */}
      {loading && repos.length === 0 && (
        <div className="flex items-center justify-center py-16">
          <Loader2 className="w-6 h-6 text-pluto-400 animate-spin" />
          <span className="ml-3 text-slate-400">Loading repositories…</span>
        </div>
      )}

      {/* Empty state */}
      {!loading && repos.length === 0 && !error && (
        <div className="bg-[#141722] border border-dashed border-slate-700 rounded-xl p-12 text-center">
          <BookOpen className="w-10 h-10 text-slate-600 mx-auto mb-3" />
          <p className="text-slate-400 text-sm">No repositories found.</p>
          <button
            onClick={() => setModalOpen(true)}
            className="mt-4 inline-flex items-center gap-2 px-4 py-2 bg-pluto-600/20 hover:bg-pluto-600/30 text-pluto-300 border border-pluto-600/30 rounded-lg text-sm transition-colors"
          >
            <Plus className="w-4 h-4" />
            Create your first repository
          </button>
        </div>
      )}

      {/* Repo count */}
      {filtered.length > 0 && (
        <p className="text-xs text-slate-500">
          {filtered.length} {filtered.length === 1 ? "repository" : "repositories"}
          {search && ` matching "${search}"`}
        </p>
      )}

      {/* Repo grid */}
      {filtered.length > 0 && (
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
                <p className="text-xs text-slate-400 leading-relaxed line-clamp-2">
                  {repo.description}
                </p>
              )}

              <div className="flex items-center gap-4 text-xs text-slate-500 mt-auto pt-2 border-t border-slate-800">
                {repo.language && (
                  <span className="flex items-center gap-1.5">
                    <span className={`w-2 h-2 rounded-full ${LANGUAGE_COLORS[repo.language] ?? "bg-slate-500"}`} />
                    {repo.language}
                  </span>
                )}
                <span className="flex items-center gap-1">
                  <Star className="w-3 h-3" />
                  {repo.stars}
                </span>
                <span className="flex items-center gap-1">
                  <GitFork className="w-3 h-3" />
                  {repo.forks}
                </span>
                <span className="ml-auto">{timeAgo(repo.updatedAt)}</span>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* No results after filter */}
      {!loading && repos.length > 0 && filtered.length === 0 && (
        <div className="text-center py-8 text-slate-500 text-sm">
          No repositories match your search.
        </div>
      )}

      {/* Create Repository modal */}
      <CreateRepoModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        orgs={orgs}
        userLogin={userLogin}
        userAvatarUrl={userAvatarUrl}
        defaultOwner={defaultOwnerForModal}
        onCreated={handleCreated}
      />
    </div>
  );
}
