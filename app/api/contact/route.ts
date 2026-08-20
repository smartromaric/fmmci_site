/**
 * Réception du formulaire.
 *
 * Tant qu'aucune destination n'est configurée, cette route répond 503 avec le
 * code `not_configured`, et l'interface le dit. Un faux « message envoyé »
 * coûterait au groupe des demandes perdues sans que personne ne le sache — ce
 * qui est bien pire qu'un formulaire qui admet ne pas être branché.
 *
 * Pour la brancher : poser `CONTACT_WEBHOOK_URL` dans l'environnement.
 */

type Payload = {
  name?: unknown;
  organisation?: unknown;
  email?: unknown;
  subject?: unknown;
  message?: unknown;
};

const text = (value: unknown, max: number) =>
  typeof value === "string" ? value.trim().slice(0, max) : "";

export async function POST(request: Request) {
  const webhook = process.env.CONTACT_WEBHOOK_URL;
  if (!webhook) {
    return Response.json({ code: "not_configured" }, { status: 503 });
  }

  let payload: Payload;
  try {
    payload = (await request.json()) as Payload;
  } catch {
    return Response.json({ code: "bad_request" }, { status: 400 });
  }

  const name = text(payload.name, 120);
  const email = text(payload.email, 200);
  const message = text(payload.message, 4000);
  if (!name || !message || !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) {
    return Response.json({ code: "bad_request" }, { status: 400 });
  }

  try {
    const response = await fetch(webhook, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        name,
        email,
        organisation: text(payload.organisation, 160),
        subject: text(payload.subject, 160),
        message,
        source: "fmmci.net",
      }),
    });
    if (!response.ok) {
      return Response.json({ code: "upstream_error" }, { status: 502 });
    }
  } catch {
    return Response.json({ code: "upstream_error" }, { status: 502 });
  }

  return Response.json({ code: "sent" });
}
