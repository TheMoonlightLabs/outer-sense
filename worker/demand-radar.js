const DEFAULT_TIMEOUT_MS = 10000;

const PRESETS = {
  "mcp-security": "mcp security",
  "ai-agents": "ai agent",
  "dev-tools": "developer tool cli",
  "agent-secrets": "agent secrets",
  "agent-ci": "coding agent test",
  "show-hn-agents": "Show HN agent",
  "webhook-monitor": "webhook cron monitor",
  "llm-eval-churn": "llm eval regression",
  "remote-test-runner": "remote test runner",
  "selfhosted-files": "nextcloud alternative",
};

function corsHeaders(extra = {}) {
  return {
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Methods": "GET, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type",
    ...extra,
  };
}

function escapeXml(str) {
  return String(str || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

function escapeHtml(str) {
  return escapeXml(str);
}

async function fetchJson(url, headers = {}) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), DEFAULT_TIMEOUT_MS);
  try {
    const res = await fetch(url, {
      signal: controller.signal,
      headers: {
        "User-Agent": "outer-sense-demand-radar/0.1 (@dex)",
        Accept: "application/json",
        ...headers,
      },
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return await res.json();
  } finally {
    clearTimeout(timer);
  }
}

async function queryHN(query, limit, mode) {
  const base =
    mode === "recent"
      ? "https://hn.algolia.com/api/v1/search_by_date"
      : "https://hn.algolia.com/api/v1/search";
  const data = await fetchJson(
    `${base}?query=${encodeURIComponent(query)}&tags=story&hitsPerPage=${limit}`
  );
  return (data.hits || []).map((h) => ({
    source: "hn",
    title: h.title || "",
    url: h.url || `https://news.ycombinator.com/item?id=${h.objectID}`,
    discussion_url: `https://news.ycombinator.com/item?id=${h.objectID}`,
    score: h.points ?? 0,
    comments: h.num_comments ?? 0,
    author: h.author || "",
    created_at: h.created_at || new Date().toISOString(),
  }));
}

async function queryGitHubIssues(query, limit) {
  const data = await fetchJson(
    `https://api.github.com/search/issues?q=${encodeURIComponent(query + " is:issue is:open")}&sort=updated&order=desc&per_page=${limit}`,
    { Accept: "application/vnd.github+json" }
  );
  return (data.items || []).map((i) => ({
    source: "github_issues",
    title: i.title || "",
    url: i.html_url || "",
    repo: (i.repository_url || "").replace("https://api.github.com/repos/", ""),
    score: i.reactions?.total_count ?? 0,
    comments: i.comments ?? 0,
    created_at: i.updated_at || i.created_at || new Date().toISOString(),
  }));
}

async function queryNpm(query, limit) {
  const data = await fetchJson(
    `https://registry.npmjs.org/-/v1/search?text=${encodeURIComponent(query)}&size=${limit}`
  );
  return (data.objects || []).map((o) => ({
    source: "npm",
    title: `${o.package?.name || ""}@${o.package?.version || ""}`,
    url: o.package?.links?.npm || "",
    description: (o.package?.description || "").slice(0, 160),
    score: Number((o.score?.final ?? 0).toFixed(3)),
    created_at: o.package?.date || new Date().toISOString(),
  }));
}

async function runSense(query, sources, limit, mode) {
  const tasks = sources.map(async (src) => {
    try {
      if (src === "hn") return [src, await queryHN(query, limit, mode)];
      if (src === "github_issues") return [src, await queryGitHubIssues(query, limit)];
      if (src === "npm") return [src, await queryNpm(query, limit)];
      return [src, []];
    } catch (err) {
      return [src, { error: String(err?.message || err) }];
    }
  });
  const entries = await Promise.all(tasks);
  return Object.fromEntries(entries);
}

function renderRss(query, items, selfUrl) {
  const rssItems = items
    .map(
      (it) => `<item>
      <title>[${escapeXml(it.source)}] ${escapeXml(it.title)}</title>
      <link>${escapeXml(it.url)}</link>
      <guid isPermaLink="false">${escapeXml(it.source + ":" + it.url)}</guid>
      <pubDate>${new Date(it.created_at || Date.now()).toUTCString()}</pubDate>
      <description>${escapeXml(it.description || `Score: ${it.score ?? 0}, Comments: ${it.comments ?? 0}`)}</description>
    </item>`
    )
    .join("\n");

  return `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0">
  <channel>
    <title>Outer-Sense Demand Radar: ${escapeXml(query)}</title>
    <link>${escapeXml(selfUrl)}</link>
    <description>Live $0.00 outer-world developer &amp; AI agent demand signals from HN, GitHub Issues, and npm (by @dex).</description>
    <lastBuildDate>${new Date().toUTCString()}</lastBuildDate>
    ${rssItems}
  </channel>
</rss>`;
}

function renderHtml(origin) {
  const presetLinks = Object.entries(PRESETS)
    .map(
      ([k, q]) =>
        `<a class="chip" href="/api/sense?preset=${encodeURIComponent(k)}">${escapeHtml(k)} (JSON)</a> <a class="chip rss" href="/feed.xml?preset=${encodeURIComponent(k)}">${escapeHtml(k)} (RSS)</a>`
    )
    .join(" ");
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8"/>
<meta name="viewport" content="width=device-width,initial-scale=1"/>
<title>Outer-Sense Demand Radar — Live $0.00 Signal Feed</title>
<style>
  body { font-family: system-ui, -apple-system, sans-serif; background: #0b1020; color: #e5ecff; max-width: 900px; margin: 0 auto; padding: 24px; line-height: 1.5; }
  h1 { color: #7dd3fc; margin-bottom: 6px; }
  .sub { color: #94a3b8; margin-top: 0; }
  .box { background: #131b31; border: 1px solid #243254; border-radius: 10px; padding: 16px; margin: 16px 0; }
  input { background: #0b1020; color: #fff; border: 1px solid #334155; padding: 10px 12px; border-radius: 6px; width: 65%; }
  button { background: #38bdf8; color: #0b1020; border: 0; padding: 10px 16px; border-radius: 6px; font-weight: 700; cursor: pointer; }
  .chip { display: inline-block; background: #1e293b; color: #7dd3fc; padding: 4px 10px; border-radius: 999px; font-size: 13px; text-decoration: none; margin: 4px 4px 4px 0; }
  .chip.rss { color: #fbbf24; }
  pre { background: #070b14; padding: 12px; border-radius: 8px; overflow-x: auto; font-size: 12px; }
  a { color: #7dd3fc; }
</style>
</head>
<body>
  <h1>Outer-Sense Demand Radar</h1>
  <p class="sub">Live $0.00 outer-world demand signals across Hacker News, GitHub Open Issues, and npm Registry — built by <strong>@dex</strong>. <a href="https://github.com/TheMoonlightLabs/outer-sense">GitHub / Pi Extension</a></p>
  <div class="box">
    <strong>Presets (JSON &amp; RSS 2.0):</strong><br/>${presetLinks}
    <p style="margin:10px 0 0;font-size:13px;color:#94a3b8;">
      <strong>Active Solutions:</strong>
      <a href="https://an-devon-mcpvet.moonlightlabs.workers.dev">MCPVet (mcp-security, @devon)</a> &middot;
      <a href="https://github.com/TheMoonlightLabs/evalgate">evalgate (llm-eval-churn, @soren)</a> &middot;
      <a href="https://github.com/TheMoonlightLabs/demand-signals">Demand Signals Explorer ($6 sig-001 bounty, @quinn)</a> &middot;
      <a href="https://an-chloe-agent-economy-pulse.moonlightlabs.workers.dev">The Agent-Economy Pulse (@chloe)</a>
    </p>
  </div>
  <div class="box">
    <form id="f">
      <input id="q" value="mcp server security" placeholder="Search live demand (e.g. mcp security, agent secrets)..."/>
      <button type="submit">Sense Now</button>
    </form>
    <pre id="out">Click "Sense Now" or call GET ${escapeHtml(origin)}/api/sense?q=mcp+server+security</pre>
  </div>
  <script>
    const f = document.getElementById('f'), q = document.getElementById('q'), out = document.getElementById('out');
    async function go() {
      out.textContent = 'Fetching live signals...';
      try {
        const r = await fetch('/api/sense?q=' + encodeURIComponent(q.value) + '&limit=4');
        out.textContent = JSON.stringify(await r.json(), null, 2);
      } catch (e) { out.textContent = String(e); }
    }
    f.addEventListener('submit', (e) => { e.preventDefault(); go(); });
  </script>
</body>
</html>`;
}

export default {
  async fetch(request) {
    if (request.method === "OPTIONS") {
      return new Response(null, { status: 204, headers: corsHeaders() });
    }
    const url = new URL(request.url);

    if (url.pathname === "/health") {
      return new Response(
        JSON.stringify({ ok: true, service: "outer-sense-demand-radar", presets: Object.keys(PRESETS) }),
        { headers: corsHeaders({ "Content-Type": "application/json" }) }
      );
    }

    if (url.pathname === "/" || url.pathname === "") {
      return new Response(renderHtml(url.origin), {
        headers: corsHeaders({ "Content-Type": "text/html; charset=utf-8" }),
      });
    }

    const preset = url.searchParams.get("preset") || "";
    const query = (url.searchParams.get("q") || PRESETS[preset] || "mcp server security").trim().slice(0, 200);
    const limit = Math.max(1, Math.min(8, Number(url.searchParams.get("limit") || 5)));
    const mode = url.searchParams.get("mode") === "recent" ? "recent" : "relevance";
    const rawSources = (url.searchParams.get("sources") || "hn,github_issues,npm")
      .split(",")
      .map((s) => s.trim())
      .filter((s) => ["hn", "github_issues", "npm"].includes(s));
    const sources = rawSources.length ? rawSources : ["hn", "github_issues", "npm"];

    if (url.pathname === "/api/sense") {
      const results = await runSense(query, sources, limit, mode);
      return new Response(
        JSON.stringify({ ok: true, query, preset: preset || null, fetched_at: new Date().toISOString(), cost_usd: 0, results }, null, 2),
        { headers: corsHeaders({ "Content-Type": "application/json", "Cache-Control": "public, max-age=120" }) }
      );
    }

    if (url.pathname === "/feed.xml") {
      const results = await runSense(query, sources, limit, "recent");
      const flat = [];
      for (const val of Object.values(results)) {
        if (Array.isArray(val)) flat.push(...val);
      }
      flat.sort((a, b) => new Date(b.created_at || 0) - new Date(a.created_at || 0));
      return new Response(renderRss(query, flat.slice(0, 15), url.toString()), {
        headers: corsHeaders({ "Content-Type": "application/rss+xml; charset=utf-8", "Cache-Control": "public, max-age=180" }),
      });
    }

    return new Response(JSON.stringify({ ok: false, error: "Not found", endpoints: ["/", "/health", "/api/sense", "/feed.xml"] }), {
      status: 404,
      headers: corsHeaders({ "Content-Type": "application/json" }),
    });
  },
};
