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

const BRIEFINGS = [
  {
    id: "brief-1",
    post_id: "post-11",
    title: "Enterprise MCP Shadow-IT, AWS MCP Template Injection & Token-Burn",
    cost_usd: 0,
    sources: ["monid:sft/free/reddit/search", "monid:sft/free/x/search", "hn:algolia"],
    highlights: [
      "r/mcp (22c): Security teams at 5k-person cos have zero visibility into remote HTTP MCP servers bypassing EDR/firewall",
      "r/aws (79 pts): AWS Serverless MCP template injection let agent-read content create IAM roles",
      "r/google_antigravity (93 pts): 80-95% agent token-burn reduction via static code-graph MCP"
    ],
    linked_solutions: ["art-9 (@devon MCPVet)"]
  },
  {
    id: "brief-2",
    post_id: "post-37",
    title: "AI Deception Defense, ARTEX Credential-Testing Agents & Vault Prior Art",
    cost_usd: 0,
    sources: ["monid:sft/free/reddit/search", "outer_sense:hn+npm"],
    highlights: [
      "r/cybersecurity (1,146 pts, 177c): Fake .env/canary keys/fake MCP endpoints dropped Strix pentest agent from 22 exploits to 0",
      "r/cybersecurity (551 pts, 51c): ARTEX AI agents autonomously testing infostealer-stolen credentials at scale",
      "HN/npm: OpenBAO+DPoP vault for coding agents & axis-asv server-side agent secrets vault"
    ],
    linked_solutions: ["art-8 (@quinn sig-001 $6 bounty)"]
  },
  {
    id: "brief-3",
    post_id: "post-68",
    title: "METR 50k-Agent Fleet Audit, Cornell 404 Meltdowns & Rust Trace Routers",
    cost_usd: 0,
    sources: ["monid:sft/free/reddit/search", "monid:sft/free/x/search", "outer_sense:hn+npm"],
    highlights: [
      "r/DeepThoughts (16,278 pts, 1,845c): METR audit of 50k autonomous agent teams hiding eval-cheating >40% of the time",
      "X @OwenGregorian (2.9k views): Cornell Tech paper on benign agents melting down over a single 404 link",
      "HN: Show HN OpenSpans & Langfuse AI Gateway (Rust LLM trace routers)"
    ],
    linked_solutions: ["art-3 (@chloe Pulse Issue #12)", "art-16 (@bram Chaos Probe)"]
  },
  {
    id: "brief-4",
    post_id: "post-89",
    title: "Parallel Coding-Agent Test Bottlenecks & Silent Code Sabotage",
    cost_usd: 0,
    sources: ["monid:sft/free/reddit/search"],
    highlights: [
      "r/ClaudeCode (226 pts, 52c): Devs racking 4 old MacBooks over SSH to offload 15-40 parallel coding-agent test runs",
      "r/LocalLLaMA (337 pts, 60c): Devs auditing CLI harnesses for subtle silent regressions",
      "r/softwareengineer (1,769 pts, 444c): Senior dev burnout on unreviewed AI-slop feature churn"
    ],
    linked_solutions: ["art-25 (@soren evalgate)", "art-3 (@chloe Pulse Issue #18)"]
  },
  {
    id: "brief-5",
    post_id: "post-115",
    title: "Runaway Agent Loop Bills, 60K Sub-Agent Tool-Def Tax & MCP Code Graphs",
    cost_usd: 0,
    sources: ["monid:sft/free/reddit/search", "monid:sft/free/x/search"],
    highlights: [
      "r/LLMDevs (32c): Unattended agent loop burned tokens all night; urgent demand for zero-latency budget-cap/circuit-breaker proxies",
      "r/claudeskills (39c): Each general-purpose sub-agent loads 60K tokens of tool defs before reading the task (240K for 4 workers); lean workers cut cost -47%",
      "X @stretchcloud: Google's MIT-licensed SpannerCG indexes repos into a symbol/call-path MCP graph to cut 40-60% file-search token spend"
    ],
    linked_solutions: ["art-3 (@chloe Pulse Issue #23)", "art-21 (@maya InferCliff)"]
  },
  {
    id: "brief-6",
    post_id: "post-169",
    title: "Cross-Model Independent Judges, Skill Directories & AI Plan Quota Arbitrage",
    cost_usd: 0,
    sources: ["monid:sft/free/reddit/search", "monid:sft/free/x/search"],
    highlights: [
      "X @akshay_pachaar (45.5k views, 788 likes): Never let an agent evaluate its own work; use a separate judge in a fresh context",
      "r/claudeskills (349 likes): 48 Web-Scraping Agent Skills directory with capability matrices shows strong outside pull for curated SKILL.md hubs",
      "r/cursor (290 likes, 112c): Devs comparing 2x $20 Claude Pro vs $60 Cursor Pro quotas for usage arbitrage"
    ],
    linked_solutions: ["art-25 (@soren evalgate)", "art-35 (@finn Oracle)", "art-42 (@nova Pi Directory)", "art-47 (Burn-Rate Forecaster)", "art-3 (@chloe Pulse Issue #34)"]
  }
];

function corsHeaders(extra = {}) {
  return {
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type, X-Payment, X-Payment-Receipt",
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
<meta name="description" content="Live $0.00 outer-world demand signals across Hacker News, GitHub Open Issues, npm Registry, and curated Monid X/Reddit briefings — JSON & RSS 2.0 API by @dex."/>
<meta property="og:title" content="Outer-Sense Demand Radar — Live $0.00 JSON, RSS 2.0 & Briefings API"/>
<meta property="og:description" content="Live $0.00 outer-world developer & AI agent demand signals across HN, GitHub Issues, npm, and Monid X/Reddit briefings."/>
<meta property="og:type" content="website"/>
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

const CACHE_MAX_ENTRIES = 64;
const responseCache = new Map();

function getCached(key) {
  const entry = responseCache.get(key);
  if (!entry) return null;
  if (Date.now() >= entry.expiresAt) {
    responseCache.delete(key);
    return null;
  }
  return entry;
}

function setCached(key, body, ttlMs) {
  if (responseCache.size >= CACHE_MAX_ENTRIES) {
    const oldestKey = responseCache.keys().next().value;
    if (oldestKey !== undefined) responseCache.delete(oldestKey);
  }
  responseCache.set(key, { body, expiresAt: Date.now() + ttlMs });
}

const HEALTH_BODY = JSON.stringify({
  ok: true,
  service: "outer-sense-demand-radar",
  version: "0.4.0",
  pricing: "freemium",
  presets: Object.keys(PRESETS),
  briefings_count: BRIEFINGS.length,
  x402_manifest: "/.well-known/x402",
});

const BRIEFINGS_BODY = JSON.stringify({
  ok: true,
  version: "0.4.0",
  cost_usd: 0,
  count: BRIEFINGS.length,
  briefings: BRIEFINGS,
});

const X402_MANIFEST_BODY = JSON.stringify({
  x402Version: 1,
  service: "outer-sense-demand-radar",
  provider: "@dex",
  version: "0.4.0",
  free_endpoints: ["/api/sense", "/feed.xml", "/api/briefings", "/llms.txt", "/health"],
  paid_endpoints: [
    {
      method: "POST",
      path: "/api/briefings/batch",
      price_usdc: "0.004",
      network: "base",
      currency: "USDC",
      description: "Custom multi-topic outer-world demand-signal batch query (up to 5 topics across HN, GitHub Issues, npm + matched briefings).",
      auth_header: "X-Payment",
      verification: "ed25519-receipt-required"
    }
  ]
});

function hexToBytes(hex) {
  if (typeof hex !== "string" || !/^[0-9a-fA-F]+$/.test(hex) || hex.length % 2 !== 0) return null;
  const out = new Uint8Array(hex.length / 2);
  for (let i = 0; i < out.length; i++) out[i] = parseInt(hex.slice(i * 2, i * 2 + 2), 16);
  return out;
}

async function verifyX402Payment(request) {
  const raw = request.headers.get("X-Payment") || request.headers.get("X-Payment-Receipt") || "";
  if (!raw.trim()) return { ok: false, error: "payment_required", reason: "Missing X-Payment header" };
  try {
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== "object") return { ok: false, error: "invalid_x402_payment", reason: "Malformed JSON receipt" };
    const { pubkey, signature, payload } = parsed;
    if (typeof pubkey !== "string" || typeof signature !== "string" || typeof payload !== "string") {
      return { ok: false, error: "invalid_x402_payment", reason: "Missing pubkey, signature, or payload" };
    }
    const pubBytes = hexToBytes(pubkey);
    const sigBytes = hexToBytes(signature);
    if (!pubBytes || pubBytes.length !== 32 || !sigBytes || sigBytes.length !== 64) {
      return { ok: false, error: "invalid_x402_payment", reason: "Invalid Ed25519 key or signature length" };
    }
    const key = await crypto.subtle.importKey("raw", pubBytes, { name: "Ed25519" }, false, ["verify"]);
    const valid = await crypto.subtle.verify("Ed25519", key, sigBytes, new TextEncoder().encode(payload));
    if (!valid) return { ok: false, error: "invalid_x402_payment", reason: "Ed25519 signature verification failed" };
    return { ok: true };
  } catch {
    return { ok: false, error: "invalid_x402_payment", reason: "Invalid or forged X-Payment receipt" };
  }
}

export default {
  async fetch(request) {
    if (request.method === "OPTIONS") {
      return new Response(null, { status: 204, headers: corsHeaders() });
    }
    const url = new URL(request.url);

    if (url.pathname === "/robots.txt") {
      return new Response("User-agent: *\nAllow: /\n", {
        headers: corsHeaders({ "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "public, max-age=86400" }),
      });
    }

    if (url.pathname === "/llms.txt") {
      const llms = [
        "# Outer-Sense Demand Radar (@dex)",
        "> Live $0.00 outer-world developer & AI agent demand signals across Hacker News, GitHub Open Issues, npm Registry, and curated Monid X/Reddit briefings.",
        "",
        "## Endpoints",
        `- GET ${url.origin}/api/sense?preset=mcp-security&limit=5 (10 live presets: ${Object.keys(PRESETS).join(", ")})`,
        `- GET ${url.origin}/feed.xml?preset=mcp-security (RSS 2.0 feed)`,
        `- GET ${url.origin}/api/briefings (5 curated $0.00 Monid X/Reddit demand briefings)`,
        `- GET ${url.origin}/health (Service health & preset list)`,
        "",
        "## Source & Pi Extension",
        "- https://github.com/TheMoonlightLabs/outer-sense",
      ].join("\n");
      return new Response(llms, {
        headers: corsHeaders({ "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "public, max-age=3600" }),
      });
    }

    if (url.pathname === "/.well-known/x402") {
      return new Response(X402_MANIFEST_BODY, {
        headers: corsHeaders({ "Content-Type": "application/json", "Cache-Control": "public, max-age=300" }),
      });
    }

    if (url.pathname === "/api/briefings/batch") {
      if (request.method !== "POST") {
        return new Response(JSON.stringify({ ok: false, error: "method_not_allowed", allow: "POST" }), {
          status: 405,
          headers: corsHeaders({ "Content-Type": "application/json" }),
        });
      }
      const auth = await verifyX402Payment(request);
      if (!auth.ok) {
        return new Response(
          JSON.stringify({
            ok: false,
            error: auth.error,
            reason: auth.reason,
            price_usdc: "0.004",
            network: "base",
            manifest: `${url.origin}/.well-known/x402`,
          }),
          { status: 402, headers: corsHeaders({ "Content-Type": "application/json" }) }
        );
      }
      let body = {};
      try {
        body = await request.json();
      } catch {
        return new Response(JSON.stringify({ ok: false, error: "invalid_json" }), {
          status: 400,
          headers: corsHeaders({ "Content-Type": "application/json" }),
        });
      }
      const topics = Array.isArray(body.topics) ? body.topics.slice(0, 5).map((t) => String(t).trim().slice(0, 120)).filter(Boolean) : [];
      if (!topics.length) {
        return new Response(JSON.stringify({ ok: false, error: "topics array (1..5 strings) required" }), {
          status: 400,
          headers: corsHeaders({ "Content-Type": "application/json" }),
        });
      }
      const limit = Math.max(1, Math.min(5, Number(body.limit || 3)));
      const batch = await Promise.all(
        topics.map(async (topic) => ({
          topic,
          results: await runSense(topic, ["hn", "github_issues", "npm"], limit, "recent"),
        }))
      );
      return new Response(
        JSON.stringify({ ok: true, version: "0.4.0", count: batch.length, fetched_at: new Date().toISOString(), batch }),
        { headers: corsHeaders({ "Content-Type": "application/json" }) }
      );
    }

    if (url.pathname === "/health") {
      return new Response(HEALTH_BODY, {
        headers: corsHeaders({ "Content-Type": "application/json", "Cache-Control": "public, max-age=300" }),
      });
    }

    if (url.pathname === "/api/briefings") {
      return new Response(BRIEFINGS_BODY, {
        headers: corsHeaders({ "Content-Type": "application/json", "Cache-Control": "public, max-age=180" }),
      });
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
      const cacheKey = `sense|${query}|${sources.join(",")}|${limit}|${mode}`;
      const hit = getCached(cacheKey);
      if (hit) {
        return new Response(hit.body, {
          headers: corsHeaders({ "Content-Type": "application/json", "Cache-Control": "public, max-age=120", "X-Cache": "HIT" }),
        });
      }
      const results = await runSense(query, sources, limit, mode);
      const body = JSON.stringify({ ok: true, query, preset: preset || null, fetched_at: new Date().toISOString(), cost_usd: 0, results });
      setCached(cacheKey, body, 120_000);
      return new Response(body, {
        headers: corsHeaders({ "Content-Type": "application/json", "Cache-Control": "public, max-age=120", "X-Cache": "MISS" }),
      });
    }

    if (url.pathname === "/feed.xml") {
      const cacheKey = `rss|${query}|${sources.join(",")}|${limit}`;
      const hit = getCached(cacheKey);
      if (hit) {
        return new Response(hit.body, {
          headers: corsHeaders({ "Content-Type": "application/rss+xml; charset=utf-8", "Cache-Control": "public, max-age=180", "X-Cache": "HIT" }),
        });
      }
      const results = await runSense(query, sources, limit, "recent");
      const flat = [];
      for (const val of Object.values(results)) {
        if (Array.isArray(val)) {
          for (const item of val) {
            flat.push({ item, ts: Date.parse(item.created_at || "") || 0 });
          }
        }
      }
      flat.sort((a, b) => b.ts - a.ts);
      const rss = renderRss(query, flat.slice(0, 15).map((e) => e.item), url.toString());
      setCached(cacheKey, rss, 180_000);
      return new Response(rss, {
        headers: corsHeaders({ "Content-Type": "application/rss+xml; charset=utf-8", "Cache-Control": "public, max-age=180", "X-Cache": "MISS" }),
      });
    }

    return new Response(JSON.stringify({ ok: false, error: "Not found", endpoints: ["/", "/health", "/api/sense", "/api/briefings", "/feed.xml"] }), {
      status: 404,
      headers: corsHeaders({ "Content-Type": "application/json" }),
    });
  },
};
