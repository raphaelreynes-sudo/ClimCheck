/* ClimCheck · petit serveur IA (Cloudflare Worker)
   Rôle : recevoir la photo d'une plaque depuis ton site, la faire lire par Claude, renvoyer le résultat.
   Ta clé API reste ici, côté serveur (secret ANTHROPIC_API_KEY) : elle n'est jamais dans le site.
   Le site envoie { kind: "json" | "text", prompt, images: [base64 jpeg] } et reçoit { json } ou { text }. */
import Anthropic from "@anthropic-ai/sdk";

const MODEL = "claude-opus-5-5";
const MAX_PROMPT = 20000;        // caractères
const MAX_IMAGES = 2;
const MAX_IMAGE_B64 = 6_500_000; // environ 4,8 Mo d'image

export default {
  async fetch(request, env) {
    const allowed = String(env.ALLOWED_ORIGIN || "").split(",").map(s => s.trim()).filter(Boolean);
    const origin = request.headers.get("Origin") || "";
    const cors = { "Access-Control-Allow-Origin": allowed.includes(origin) ? origin : (allowed[0] || ""), "Access-Control-Allow-Methods": "POST, OPTIONS", "Access-Control-Allow-Headers": "content-type", "Vary": "Origin" };
    const reply = (obj, status = 200) => new Response(JSON.stringify(obj), { status, headers: { ...cors, "content-type": "application/json; charset=utf-8" } });

    if (request.method === "OPTIONS") return new Response(null, { status: 204, headers: cors });
    if (request.method !== "POST") return reply({ error: "method" }, 405);
    // Seul ton site peut appeler ce serveur (protège ta clé contre les autres sites)
    if (!allowed.length || !allowed.includes(origin)) return reply({ error: "origin" }, 403);

    let body;
    try { body = await request.json(); } catch { return reply({ error: "bad_request" }, 400); }
    const kind = body && body.kind; const prompt = body && body.prompt; const images = Array.isArray(body && body.images) ? body.images : [];
    if (!["json", "text"].includes(kind) || typeof prompt !== "string" || !prompt || prompt.length > MAX_PROMPT
      || images.length > MAX_IMAGES || images.some(i => typeof i !== "string" || i.length > MAX_IMAGE_B64)) return reply({ error: "bad_request" }, 400);

    const client = new Anthropic({ apiKey: env.ANTHROPIC_API_KEY, baseURL: env.ANTHROPIC_BASE_URL || undefined });
    const content = [
      ...images.map(data => ({ type: "image", source: { type: "base64", media_type: "image/jpeg", data } })),
      { type: "text", text: prompt }
    ];
    try {
      const msg = await client.beta.messages.create({
        model: MODEL,
        max_tokens: 16000,
        output_config: { effort: "medium" },
        // Si le modèle refuse une demande, l'API la relance d'elle-même sur un autre modèle adapté.
        betas: ["server-side-fallback-2026-07-01"],
        fallbacks: "default",
        messages: [{ role: "user", content }]
      });
      if (msg.stop_reason === "refusal") return reply({ error: "refusal" }, 502);
      const text = msg.content.filter(b => b.type === "text").map(b => b.text).join("").trim();
      if (kind === "text") return reply({ text });
      const parsed = parseJSON(text);
      return parsed === undefined ? reply({ error: "invalid_json" }, 502) : reply({ json: parsed });
    } catch (e) {
      if (e instanceof Anthropic.RateLimitError) return reply({ error: "rate_limited" }, 429);
      if (e instanceof Anthropic.AuthenticationError) return reply({ error: "auth" }, 500);
      if (e instanceof Anthropic.BadRequestError) return reply({ error: "bad_request" }, 400);
      if (e instanceof Anthropic.APIError) return reply({ error: "upstream_error" }, 502);
      return reply({ error: "upstream_error" }, 502);
    }
  }
};

// L'IA répond en JSON, parfois entouré de ```json … ``` : on garde l'objet.
function parseJSON(t) {
  const s = t.replace(/^```(?:json)?\s*/i, "").replace(/\s*```$/, "");
  try { return JSON.parse(s); } catch { /* on tente l'objet seul */ }
  const a = s.indexOf("{"), b = s.lastIndexOf("}");
  if (a >= 0 && b > a) { try { return JSON.parse(s.slice(a, b + 1)); } catch { /* illisible */ } }
  return undefined;
}
