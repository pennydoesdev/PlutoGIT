"use client";
import { useState } from "react";
import { Copy, CheckCircle2, Cpu, ChevronDown } from "lucide-react";

interface McpClient {
  id: string;
  name: string;
  description: string;
  configFile: string;
  configPath: string;
  docs: string;
}

const MCP_CLIENTS: McpClient[] = [
  {
    id: "claude-desktop",
    name: "Claude Desktop",
    description: "Anthropic's official desktop app for Mac and Windows",
    configFile: "claude_desktop_config.json",
    configPath: "~/Library/Application Support/Claude/claude_desktop_config.json (Mac)\n%APPDATA%\\Claude\\claude_desktop_config.json (Windows)",
    docs: "https://modelcontextprotocol.io/quickstart/user",
  },
  {
    id: "cursor",
    name: "Cursor IDE",
    description: "AI-powered code editor with MCP support",
    configFile: ".cursor/mcp.json",
    configPath: "~/.cursor/mcp.json (global) or .cursor/mcp.json (project)",
    docs: "https://docs.cursor.com/context/model-context-protocol",
  },
  {
    id: "windsurf",
    name: "Windsurf (Codeium)",
    description: "AI coding assistant with MCP integration",
    configFile: "mcp_config.json",
    configPath: "~/.codeium/windsurf/mcp_config.json",
    docs: "https://docs.codeium.com/windsurf/mcp",
  },
  {
    id: "continue",
    name: "Continue.dev",
    description: "Open-source AI code assistant for VS Code and JetBrains",
    configFile: "config.json",
    configPath: "~/.continue/config.json",
    docs: "https://docs.continue.dev/customize/model-context-protocol",
  },
  {
    id: "zed",
    name: "Zed Editor",
    description: "High-performance code editor with MCP support",
    configFile: "settings.json",
    configPath: "~/.config/zed/settings.json",
    docs: "https://zed.dev/docs/mcp",
  },
];

const AI_MODELS = [
  { id: "claude-opus-4-7", name: "Claude Opus 4.7", provider: "Anthropic", mcp: true },
  { id: "claude-sonnet-4-6", name: "Claude Sonnet 4.6", provider: "Anthropic", mcp: true },
  { id: "claude-haiku-4-5", name: "Claude Haiku 4.5", provider: "Anthropic", mcp: true },
  { id: "gpt-4o", name: "GPT-4o", provider: "OpenAI", mcp: false },
  { id: "gpt-4o-mini", name: "GPT-4o mini", provider: "OpenAI", mcp: false },
  { id: "o3", name: "o3", provider: "OpenAI", mcp: false },
  { id: "o4-mini", name: "o4-mini", provider: "OpenAI", mcp: false },
  { id: "gemini-2-5-pro", name: "Gemini 2.5 Pro", provider: "Google", mcp: true },
  { id: "gemini-2-0-flash", name: "Gemini 2.0 Flash", provider: "Google", mcp: true },
  { id: "gemini-1-5-pro", name: "Gemini 1.5 Pro", provider: "Google", mcp: false },
  { id: "grok-3", name: "Grok-3", provider: "xAI", mcp: false },
  { id: "grok-2", name: "Grok-2", provider: "xAI", mcp: false },
  { id: "mistral-large-2", name: "Mistral Large 2", provider: "Mistral", mcp: false },
  { id: "codestral", name: "Codestral", provider: "Mistral", mcp: false },
  { id: "llama-3-3-70b", name: "Llama 3.3 70B", provider: "Meta", mcp: false },
  { id: "llama-3-1-405b", name: "Llama 3.1 405B", provider: "Meta", mcp: false },
  { id: "deepseek-v3", name: "DeepSeek-V3", provider: "DeepSeek", mcp: false },
  { id: "deepseek-r1", name: "DeepSeek-R1", provider: "DeepSeek", mcp: false },
  { id: "command-r-plus", name: "Command R+", provider: "Cohere", mcp: false },
  { id: "minimax-moe", name: "Minimax MoE", provider: "Minimax", mcp: false },
];

function generateConfig(client: McpClient, serverPath: string, githubToken: string): string {
  const commonServer = {
    command: "node",
    args: [`${serverPath}/dist/mcp-stdio.js`],
    env: {
      GITHUB_TOKEN: githubToken || "ghp_your_token_here",
    },
  };

  if (client.id === "claude-desktop") {
    return JSON.stringify(
      {
        mcpServers: {
          plutogit: commonServer,
        },
      },
      null,
      2
    );
  }

  if (client.id === "cursor" || client.id === "windsurf") {
    return JSON.stringify(
      {
        mcpServers: {
          plutogit: commonServer,
        },
      },
      null,
      2
    );
  }

  if (client.id === "continue") {
    return JSON.stringify(
      {
        experimental: {
          modelContextProtocolServers: [
            {
              transport: {
                type: "stdio",
                command: "node",
                args: [`${serverPath}/dist/mcp-stdio.js`],
                env: {
                  GITHUB_TOKEN: githubToken || "ghp_your_token_here",
                },
              },
            },
          ],
        },
      },
      null,
      2
    );
  }

  if (client.id === "zed") {
    return JSON.stringify(
      {
        context_servers: {
          plutogit: {
            command: {
              path: "node",
              args: [`${serverPath}/dist/mcp-stdio.js`],
              env: {
                GITHUB_TOKEN: githubToken || "ghp_your_token_here",
              },
            },
          },
        },
      },
      null,
      2
    );
  }

  return JSON.stringify({ mcpServers: { plutogit: commonServer } }, null, 2);
}

export default function McpGeneratorPage() {
  const [selectedClient, setSelectedClient] = useState<McpClient>(MCP_CLIENTS[0]);
  const [serverPath, setServerPath] = useState("/path/to/plutogit/server");
  const [githubToken, setGithubToken] = useState("");
  const [copied, setCopied] = useState(false);

  const config = generateConfig(selectedClient, serverPath, githubToken);

  async function copyConfig() {
    await navigator.clipboard.writeText(config);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  return (
    <div className="space-y-8 max-w-4xl">
      {/* Header */}
      <div className="bg-[#141722] border border-slate-800 rounded-xl p-6">
        <div className="flex items-center gap-3 mb-2">
          <Cpu className="w-5 h-5 text-pluto-400" />
          <h2 className="font-semibold text-white">MCP Config Generator</h2>
        </div>
        <p className="text-sm text-slate-400">
          Generate the configuration snippet to add PlutoGIT as an MCP server in your AI client.
          PlutoGIT exposes 15 tools that let AI models push files to GitHub, manage repositories, and control branches.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Left: configuration inputs */}
        <div className="space-y-5">
          {/* Client selector */}
          <div>
            <label className="block text-xs font-medium text-slate-400 mb-2">AI Client</label>
            <div className="space-y-2">
              {MCP_CLIENTS.map((client) => (
                <button
                  key={client.id}
                  onClick={() => setSelectedClient(client)}
                  className={`w-full text-left px-4 py-3 rounded-lg border transition-all ${
                    selectedClient.id === client.id
                      ? "border-pluto-500 bg-pluto-500/10"
                      : "border-slate-800 bg-[#141722] hover:border-slate-600"
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium text-white">{client.name}</span>
                    {selectedClient.id === client.id && (
                      <CheckCircle2 className="w-4 h-4 text-pluto-400" />
                    )}
                  </div>
                  <p className="text-xs text-slate-500 mt-0.5">{client.description}</p>
                </button>
              ))}
            </div>
          </div>

          {/* Server path */}
          <div>
            <label className="block text-xs font-medium text-slate-400 mb-1.5">
              PlutoGIT Server Path
            </label>
            <input
              value={serverPath}
              onChange={(e) => setServerPath(e.target.value)}
              placeholder="/path/to/plutogit/server"
              className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2.5 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-pluto-500 font-mono"
            />
            <p className="text-xs text-slate-500 mt-1">
              Absolute path to the <code className="font-mono">server/</code> directory after running <code className="font-mono">npm run build</code>.
            </p>
          </div>

          {/* Token (optional preview) */}
          <div>
            <label className="block text-xs font-medium text-slate-400 mb-1.5">
              GitHub Token <span className="text-slate-600">(optional — for preview)</span>
            </label>
            <input
              type="password"
              value={githubToken}
              onChange={(e) => setGithubToken(e.target.value)}
              placeholder="ghp_xxxxxxxxxxxxxxxxxxxx"
              className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2.5 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-pluto-500 font-mono"
            />
            <p className="text-xs text-slate-500 mt-1">
              Included in the generated config. Leave blank to fill in manually later.
            </p>
          </div>

          {/* Config path info */}
          <div className="bg-slate-900/50 rounded-lg p-4 border border-slate-800">
            <div className="flex items-center gap-2 mb-2">
              <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
              <span className="text-xs font-medium text-slate-400">Config file location</span>
            </div>
            <pre className="text-xs text-slate-300 whitespace-pre-wrap font-mono">{selectedClient.configPath}</pre>
          </div>
        </div>

        {/* Right: generated config */}
        <div className="flex flex-col gap-4">
          <div className="flex items-center justify-between">
            <label className="text-xs font-medium text-slate-400">Generated Config</label>
            <button
              onClick={copyConfig}
              className="flex items-center gap-1.5 text-xs px-3 py-1.5 bg-pluto-600/20 hover:bg-pluto-600/30 text-pluto-300 border border-pluto-600/30 rounded-lg transition-colors"
            >
              {copied ? <CheckCircle2 className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
              {copied ? "Copied!" : "Copy"}
            </button>
          </div>
          <pre className="flex-1 bg-slate-900 border border-slate-800 rounded-xl p-4 text-xs text-slate-200 font-mono overflow-auto whitespace-pre leading-relaxed min-h-[300px]">
            {config}
          </pre>

          {/* Steps */}
          <div className="bg-[#141722] border border-slate-800 rounded-xl p-4 space-y-3">
            <p className="text-xs font-semibold text-slate-300">Setup steps:</p>
            <ol className="space-y-2 text-xs text-slate-400 list-decimal list-inside">
              <li>
                Clone PlutoGIT and install dependencies:
                <code className="block font-mono text-slate-300 bg-slate-900 rounded px-2 py-1 mt-1">
                  git clone https://github.com/pennydoesdev/plutogit && cd plutogit/server && npm install && npm run build
                </code>
              </li>
              <li>Copy the config above into the config file for {selectedClient.name}</li>
              <li>Update the path and your GitHub token</li>
              <li>Restart {selectedClient.name}</li>
              <li>
                Test by asking your AI:{" "}
                <em>&ldquo;Use PlutoGIT to list my GitHub repositories&rdquo;</em>
              </li>
            </ol>
          </div>
        </div>
      </div>

      {/* Model support table */}
      <div>
        <h3 className="text-sm font-semibold text-slate-400 uppercase tracking-wider mb-4">
          MCP Support by Model
        </h3>
        <div className="bg-[#141722] border border-slate-800 rounded-xl overflow-hidden">
          <div className="grid grid-cols-4 px-4 py-3 border-b border-slate-800 text-xs font-medium text-slate-500 uppercase tracking-wider">
            <span>Model</span>
            <span>Provider</span>
            <span>Native MCP</span>
            <span>Via REST API</span>
          </div>
          <div className="divide-y divide-slate-800/50">
            {AI_MODELS.map(({ id, name, provider, mcp }) => (
              <div key={id} className="grid grid-cols-4 px-4 py-3 text-sm hover:bg-slate-800/20 transition-colors">
                <span className="text-white font-medium">{name}</span>
                <span className="text-slate-400">{provider}</span>
                <span>
                  {mcp ? (
                    <span className="inline-flex items-center gap-1 text-emerald-400 text-xs">
                      <CheckCircle2 className="w-3.5 h-3.5" /> Yes
                    </span>
                  ) : (
                    <span className="text-slate-600 text-xs">Via client</span>
                  )}
                </span>
                <span className="text-emerald-400 text-xs">
                  <CheckCircle2 className="w-3.5 h-3.5 inline mr-1" />
                  Always
                </span>
              </div>
            ))}
          </div>
        </div>
        <p className="text-xs text-slate-500 mt-3">
          Models without native MCP can use PlutoGIT via the REST API with function/tool calling.
          See <code className="font-mono">docs/api-reference.md</code> for details.
        </p>
      </div>
    </div>
  );
}
