import { GitCommit, Upload, BookOpen, Plug, ArrowRight, Zap, Shield, Globe } from "lucide-react";
import Link from "next/link";

const stats = [
  { label: "MCP Tools Available", value: "15", icon: Zap, color: "text-pluto-400" },
  { label: "Supported AI Models", value: "20+", icon: Globe, color: "text-emerald-400" },
  { label: "GitHub Scopes", value: "Full", icon: Shield, color: "text-amber-400" },
  { label: "Bulk Push", value: "Yes", icon: Upload, color: "text-sky-400" },
];

const quickActions = [
  {
    href: "/connections",
    label: "Add GitHub Token",
    description: "Connect your GitHub account",
    icon: Plug,
    color: "from-pluto-500 to-pluto-700",
  },
  {
    href: "/mcp-generator",
    label: "Generate MCP Config",
    description: "Configure your AI client",
    icon: Zap,
    color: "from-emerald-500 to-emerald-700",
  },
  {
    href: "/bulk-upload",
    label: "Bulk Upload",
    description: "Push multiple files at once",
    icon: Upload,
    color: "from-sky-500 to-sky-700",
  },
  {
    href: "/repositories",
    label: "Browse Repos",
    description: "Explore your repositories",
    icon: BookOpen,
    color: "from-amber-500 to-amber-700",
  },
];

const supportedModels = [
  { name: "Claude Opus 4.7", provider: "Anthropic", badge: "Latest" },
  { name: "Claude Sonnet 4.6", provider: "Anthropic", badge: "" },
  { name: "Claude Haiku 4.5", provider: "Anthropic", badge: "" },
  { name: "GPT-4o", provider: "OpenAI", badge: "" },
  { name: "GPT-4o mini", provider: "OpenAI", badge: "" },
  { name: "o3", provider: "OpenAI", badge: "Latest" },
  { name: "Gemini 2.5 Pro", provider: "Google", badge: "Latest" },
  { name: "Gemini 2.0 Flash", provider: "Google", badge: "" },
  { name: "Grok-3", provider: "xAI", badge: "Latest" },
  { name: "Grok-2", provider: "xAI", badge: "" },
  { name: "Mistral Large 2", provider: "Mistral", badge: "" },
  { name: "Codestral", provider: "Mistral", badge: "" },
  { name: "Llama 3.3 70B", provider: "Meta", badge: "" },
  { name: "Llama 3.1 405B", provider: "Meta", badge: "" },
  { name: "DeepSeek-V3", provider: "DeepSeek", badge: "" },
  { name: "DeepSeek-R1", provider: "DeepSeek", badge: "" },
  { name: "Command R+", provider: "Cohere", badge: "" },
  { name: "Minimax MoE", provider: "Minimax", badge: "" },
  { name: "Perplexity Sonar", provider: "Perplexity", badge: "" },
  { name: "Qwen2.5-Max", provider: "Alibaba", badge: "" },
];

const providerColors: Record<string, string> = {
  Anthropic: "bg-amber-400/10 text-amber-400 border-amber-400/20",
  OpenAI: "bg-emerald-400/10 text-emerald-400 border-emerald-400/20",
  Google: "bg-sky-400/10 text-sky-400 border-sky-400/20",
  xAI: "bg-purple-400/10 text-purple-400 border-purple-400/20",
  Mistral: "bg-orange-400/10 text-orange-400 border-orange-400/20",
  Meta: "bg-blue-400/10 text-blue-400 border-blue-400/20",
  DeepSeek: "bg-cyan-400/10 text-cyan-400 border-cyan-400/20",
  Cohere: "bg-rose-400/10 text-rose-400 border-rose-400/20",
  Minimax: "bg-pink-400/10 text-pink-400 border-pink-400/20",
  Perplexity: "bg-teal-400/10 text-teal-400 border-teal-400/20",
  Alibaba: "bg-red-400/10 text-red-400 border-red-400/20",
};

export default function DashboardPage() {
  return (
    <div className="space-y-8 max-w-6xl">
      {/* Hero */}
      <div className="rounded-2xl bg-gradient-to-br from-pluto-900/40 to-slate-800/40 border border-pluto-800/40 p-8">
        <div className="flex items-start justify-between">
          <div>
            <div className="flex items-center gap-2 mb-3">
              <GitCommit className="w-5 h-5 text-pluto-400" />
              <span className="text-sm font-medium text-pluto-400 uppercase tracking-wider">PlutoGIT</span>
            </div>
            <h2 className="text-3xl font-bold text-white mb-2">
              Universal AI → GitHub Connector
            </h2>
            <p className="text-slate-400 max-w-xl leading-relaxed">
              Push files from any AI model to any GitHub repository via MCP tools or REST API.
              Supports bulk uploads, organizations, fine-grained permissions, and all 20+ major AI models.
            </p>
          </div>
        </div>
        <div className="flex gap-3 mt-6">
          <Link
            href="/mcp-generator"
            className="flex items-center gap-2 px-4 py-2.5 bg-pluto-600 hover:bg-pluto-500 text-white rounded-lg text-sm font-medium transition-colors"
          >
            Get Started
            <ArrowRight className="w-4 h-4" />
          </Link>
          <Link
            href="/connections"
            className="flex items-center gap-2 px-4 py-2.5 border border-slate-700 hover:border-slate-500 text-slate-300 hover:text-white rounded-lg text-sm font-medium transition-colors"
          >
            Add GitHub Token
          </Link>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map(({ label, value, icon: Icon, color }) => (
          <div key={label} className="bg-[#141722] border border-slate-800 rounded-xl p-5">
            <Icon className={`w-5 h-5 ${color} mb-3`} />
            <div className="text-2xl font-bold text-white">{value}</div>
            <div className="text-xs text-slate-400 mt-1">{label}</div>
          </div>
        ))}
      </div>

      {/* Quick Actions */}
      <div>
        <h3 className="text-sm font-semibold text-slate-400 uppercase tracking-wider mb-4">Quick Actions</h3>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {quickActions.map(({ href, label, description, icon: Icon, color }) => (
            <Link
              key={href}
              href={href}
              className="group bg-[#141722] border border-slate-800 hover:border-slate-700 rounded-xl p-5 transition-all"
            >
              <div className={`w-10 h-10 rounded-lg bg-gradient-to-br ${color} flex items-center justify-center mb-3`}>
                <Icon className="w-5 h-5 text-white" />
              </div>
              <div className="font-medium text-white text-sm group-hover:text-pluto-300 transition-colors">{label}</div>
              <div className="text-xs text-slate-500 mt-1">{description}</div>
            </Link>
          ))}
        </div>
      </div>

      {/* Supported Models */}
      <div>
        <h3 className="text-sm font-semibold text-slate-400 uppercase tracking-wider mb-4">
          Supported AI Models (Top 20)
        </h3>
        <div className="bg-[#141722] border border-slate-800 rounded-xl p-5">
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
            {supportedModels.map(({ name, provider, badge }) => (
              <div
                key={name}
                className="flex items-center justify-between bg-slate-900/50 rounded-lg px-3 py-2.5 border border-slate-800"
              >
                <div>
                  <div className="text-xs font-medium text-slate-200">{name}</div>
                  <span
                    className={`inline-block text-[10px] px-1.5 py-0.5 rounded border mt-1 ${providerColors[provider] ?? "bg-slate-700 text-slate-300 border-slate-600"}`}
                  >
                    {provider}
                  </span>
                </div>
                {badge && (
                  <span className="text-[9px] bg-pluto-500/20 text-pluto-300 border border-pluto-500/30 px-1.5 py-0.5 rounded-full">
                    {badge}
                  </span>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
