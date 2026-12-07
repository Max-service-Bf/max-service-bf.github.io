// Max Service BF — passerelle de paiement (préparation uniquement)
// Déployer comme Worker Cloudflare séparé après validation de PayDunya.
// Aucun paiement réel n'est activé dans cette version.
const SITE_ORIGIN = "https://max-service-bf.github.io";
const RATE = 5;

function json(data, status = 200, origin = SITE_ORIGIN) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      "content-type": "application/json; charset=utf-8",
      "cache-control": "no-store",
      "access-control-allow-origin": origin,
      "access-control-allow-methods": "GET,POST,OPTIONS",
      "access-control-allow-headers": "content-type,authorization"
    }
  });
}

function splitAmount(value) {
  const total = Number(value);
  if (!Number.isSafeInteger(total) || total < 1) {
    throw new Error("Le montant doit être un entier positif en FCFA.");
  }
  const commission = Math.floor((total * RATE) / 100);
  return {
    currency: "XOF",
    total,
    commissionRate: RATE,
    commission,
    sellerNet: total - commission
  };
}

export default {
  async fetch(request, env) {
    const origin = request.headers.get("Origin") || "";
    if (origin && origin !== SITE_ORIGIN) {
      return json({ error: "Origine non autorisée." }, 403, SITE_ORIGIN);
    }

    if (request.method === "OPTIONS") {
      return new Response(null, {
        status: 204,
        headers: {
          "access-control-allow-origin": SITE_ORIGIN,
          "access-control-allow-methods": "GET,POST,OPTIONS",
          "access-control-allow-headers": "content-type,authorization",
          "access-control-max-age": "86400"
        }
      });
    }

    const url = new URL(request.url);

    if (request.method === "GET" && url.pathname === "/health") {
      return json({
        service: "max-service-payments",
        status: "prepared",
        livePayments: false
      });
    }

    if (request.method === "POST" && url.pathname === "/api/commission/quote") {
      try {
        const body = await request.json();
        const result = splitAmount(body.total);
        return json({ ok: true, ...result });
      } catch (error) {
        return json({ ok: false, error: error.message || "Montant invalide." }, 400);
      }
    }

    if (request.method === "POST" && url.pathname === "/api/payment/create") {
      // À compléter uniquement après confirmation écrite de PayDunya :
      // - authentifier l'acheteur et vérifier la commande côté serveur ;
      // - relire le prix depuis la base, jamais depuis le navigateur ;
      // - créer la facture PayDunya avec une référence unique ;
      // - appliquer le mécanisme de split/payout officiellement supporté ;
      // - enregistrer la transaction en attente dans Firestore.
      return json({
        ok: false,
        code: "PAYMENTS_NOT_CONFIGURED",
        message: "Les paiements sont désactivés en attente de la validation PayDunya."
      }, 503);
    }

    if (request.method === "POST" && url.pathname === "/api/payment/webhook") {
      // À compléter avec la vérification cryptographique/signature PayDunya,
      // la validation du montant/référence et une gestion idempotente.
      // Ne jamais marquer une commande payée sur la seule base du navigateur.
      return json({
        ok: false,
        code: "WEBHOOK_NOT_CONFIGURED",
        message: "Notification de paiement non activée."
      }, 503);
    }

    return json({ error: "Route introuvable." }, 404);
  }
};
