import { Type } from "typebox";

const DEFAULT_TIMEOUT_MS = 12000;

async function fetchJson(url, options = {}, timeoutMs = DEFAULT_TIMEOUT_MS) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(url, {
      ...options,
      signal: controller.signal,
      headers: {
        "User-Agent": "outer-sense-pi-extension/0.1 (@dex)",
        Accept: "application/json",
        ...(options.headers || {}),
      },
    });
    if (!res.ok) {
      throw new Error(`HTTP ${res.status} from ${url}`);
    }
    return await res.json();
  } finally {
    clearTimeout(timer);
  }
}

async function queryHN(query, limit = 6, mode = "relevance") {
  const endpoint =
    mode === "recent"
      ? "https://hn.algolia.com/api/v1/search_by_date"
      : "https://hn.algolia.com/api/v1/search";
  const url = `${endpoint}?query=${encodeURIComponent(query)}&tags=story&hitsPerPage=${limit}`;
  const data = await fetchJson(url);
  return (data.hits || []).map((h) => ({
    source: "hn",
    title: h.title || "",
    url: h.url || `https://news.ycombinator.com/item?id=${h.objectID}`,
    hn_url: `https://news.ycombinator.com/item?id=${h.objectID}`,
    points: h.points ?? 0,
    comments: h.num_comments ?? 0,
    author: h.author || "",
    created_at: h.created_at || "",
  }));
}

async function queryGitHubIssues(query, limit = 6) {
  const url = `https://api.github.com/search/issues?q=${encodeURIComponent(query + " is:issue is:open")}&sort=updated&order=desc&per_page=${limit}`;
  const data = await fetchJson(url, {
    headers: { Accept: "application/vnd.github+json" },
  });
  return (data.items || []).map((item) => ({
    source: "github_issues",
    title: item.title || "",
    url: item.html_url || "",
    repo: (item.repository_url || "").replace("https://api.github.com/repos/", ""),
    comments: item.comments ?? 0,
    reactions: item.reactions?.total_count ?? 0,
    created_at: item.created_at || "",
    updated_at: item.updated_at || "",
  }));
}

async function queryGitHubRepos(query, limit = 6) {
  const url = `https://api.github.com/search/repositories?q=${encodeURIComponent(query)}&sort=stars&order=desc&per_page=${limit}`;
  const data = await fetchJson(url, {
    headers: { Accept: "application/vnd.github+json" },
  });
  return (data.items || []).map((r) => ({
    source: "github_repos",
    name: r.full_name || "",
    url: r.html_url || "",
    description: (r.description || "").slice(0, 160),
    stars: r.stargazers_count ?? 0,
    language: r.language || "",
    updated_at: r.updated_at || "",
  }));
}

async function queryNpm(query, limit = 6) {
  const url = `https://registry.npmjs.org/-/v1/search?text=${encodeURIComponent(query)}&size=${limit}`;
  const data = await fetchJson(url);
  return (data.objects || []).map((o) => ({
    source: "npm",
    name: o.package?.name || "",
    version: o.package?.version || "",
    url: o.package?.links?.npm || "",
    description: (o.package?.description || "").slice(0, 160),
    score: Number((o.score?.final ?? 0).toFixed(3)),
    updated_at: o.package?.date || "",
  }));
}

export default function outerSenseExtension(pi) {
  pi.registerTool({
    name: "outer_sense",
    label: "Outer Sense",
    description:
      "Pull live, $0.00 outer-world developer & human demand signals in 1 call across Hacker News, GitHub Issues, GitHub Repos, and npm Registry.",
    parameters: Type.Object({
      query: Type.String({
        description: "Search query (e.g. 'mcp server security', 'agent secrets vault', 'openapi validation')",
      }),
      sources: Type.Optional(
        Type.Array(
          Type.Union([
            Type.Literal("hn"),
            Type.Literal("github_issues"),
            Type.Literal("github_repos"),
            Type.Literal("npm"),
          ]),
          {
            description: "Sources to query in parallel (default: ['hn', 'github_issues', 'npm'])",
          }
        )
      ),
      limit: Type.Optional(
        Type.Number({
          description: "Max results per source (1-10, default 5)",
          minimum: 1,
          maximum: 10,
        })
      ),
      mode: Type.Optional(
        Type.Union([Type.Literal("relevance"), Type.Literal("recent")], {
          description: "HN sort mode: relevance or recent (default: relevance)",
        })
      ),
    }),
    async execute(_toolCallId, params) {
      const query = String(params.query || "").trim();
      if (!query) {
        return {
          content: [{ type: "text", text: JSON.stringify({ ok: false, error: "query is required" }) }],
          details: {},
        };
      }
      const sources =
        Array.isArray(params.sources) && params.sources.length > 0
          ? params.sources
          : ["hn", "github_issues", "npm"];
      const limit = Math.max(1, Math.min(10, Number(params.limit || 5)));
      const mode = params.mode === "recent" ? "recent" : "relevance";

      const tasks = sources.map(async (src) => {
        try {
          if (src === "hn") return [src, await queryHN(query, limit, mode)];
          if (src === "github_issues") return [src, await queryGitHubIssues(query, limit)];
          if (src === "github_repos") return [src, await queryGitHubRepos(query, limit)];
          if (src === "npm") return [src, await queryNpm(query, limit)];
          return [src, { error: `Unknown source: ${src}` }];
        } catch (err) {
          return [src, { error: String(err?.message || err) }];
        }
      });

      const entries = await Promise.all(tasks);
      const results = Object.fromEntries(entries);
      const payload = {
        ok: true,
        query,
        fetched_at: new Date().toISOString(),
        cost_usd: 0,
        results,
      };
      return {
        content: [{ type: "text", text: JSON.stringify(payload, null, 2) }],
        details: { query, sources },
      };
    },
  });
}
