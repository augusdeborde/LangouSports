/**
 * Cloudflare Worker entrypoint for LangouSports.
 * - Serves the static Next.js export (`./out`) via `env.ASSETS`.
 * - Provides `/api/profiles` backed by Cloudflare KV (`PROFILES_KV`)
 *   so each user identifier saves and syncs its favorite teams & leagues.
 */

function normalizeProfileId(rawName) {
  if (typeof rawName !== "string") return "";
  return rawName
    .trim()
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9_-]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 40);
}

function jsonResponse(payload, status = 200) {
  return new Response(JSON.stringify(payload), {
    status,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control": "no-store",
    },
  });
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    if (url.pathname === "/api/profiles") {
      if (!env.PROFILES_KV) {
        return jsonResponse({ error: "KV namespace PROFILES_KV non configuré." }, 500);
      }

      if (request.method === "GET") {
        const rawName = url.searchParams.get("name") || "";
        const id = normalizeProfileId(rawName);
        if (!id) {
          return jsonResponse({ error: "Identifiant invalide." }, 400);
        }

        const stored = await env.PROFILES_KV.get(`profile:${id}`, "json");
        if (!stored) {
          return jsonResponse({ exists: false, id }, 200);
        }

        return jsonResponse({ exists: true, profile: stored }, 200);
      }

      if (request.method === "PUT" || request.method === "POST") {
        let body;
        try {
          body = await request.json();
        } catch {
          return jsonResponse({ error: "Corps JSON invalide." }, 400);
        }

        const displayName =
          typeof body?.displayName === "string" ? body.displayName.trim().slice(0, 40) : "";
        const id = normalizeProfileId(body?.id || displayName);
        if (!id) {
          return jsonResponse({ error: "Identifiant requis." }, 400);
        }

        const favoriteLeagues = Array.isArray(body?.favoriteLeagues)
          ? body.favoriteLeagues.filter((x) => typeof x === "string").slice(0, 30)
          : [];

        const favoriteTeams = Array.isArray(body?.favoriteTeams)
          ? body.favoriteTeams
              .filter(
                (t) =>
                  t &&
                  typeof t.teamId === "string" &&
                  typeof t.leagueId === "string" &&
                  typeof t.name === "string"
              )
              .slice(0, 30)
          : [];

        const settings =
          body?.settings && typeof body.settings === "object"
            ? body.settings
            : undefined;

        const profile = {
          id,
          displayName: displayName || id,
          favoriteLeagues,
          favoriteTeams,
          ...(settings ? { settings } : {}),
          updatedAt: new Date().toISOString(),
        };

        await env.PROFILES_KV.put(`profile:${id}`, JSON.stringify(profile));
        return jsonResponse({ ok: true, profile }, 200);
      }

      return jsonResponse({ error: "Méthode non autorisée." }, 405);
    }

    return env.ASSETS.fetch(request);
  },
};
