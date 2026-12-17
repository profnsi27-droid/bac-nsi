import { createClient } from "npm:@supabase/supabase-js@2";

const cors = { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type", "Access-Control-Allow-Methods": "POST, OPTIONS" };
Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  if (req.method !== "POST") return Response.json({ error: "Méthode invalide" }, { status: 405, headers: cors });
  const url = Deno.env.get("SUPABASE_URL")!, anon = Deno.env.get("SUPABASE_ANON_KEY")!, service = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
  const auth = req.headers.get("Authorization");
  if (!auth) return Response.json({ error: "Authentification requise" }, { status: 401, headers: cors });
  const client = createClient(url, anon, { global: { headers: { Authorization: auth } } });
  const { data: { user }, error: authError } = await client.auth.getUser();
  if (authError || !user) return Response.json({ error: "Session invalide" }, { status: 401, headers: cors });
  const admin = createClient(url, service);
  const { data: profile } = await admin.from("profiles").select("full_name,role,approved").eq("id", user.id).single();
  if (!profile || profile.role !== "student" || profile.approved) return Response.json({ ok: true }, { headers: cors });
  const { data: request } = await admin.from("access_requests").select("id,notified_at").eq("user_id", user.id).single();
  if (!request || request.notified_at) return Response.json({ ok: true, alreadyNotified: true }, { headers: cors });
  const resendKey = Deno.env.get("RESEND_API_KEY");
  const from = Deno.env.get("ACCESS_EMAIL_FROM");
  if (!resendKey || !from) return Response.json({ error: "Service d'envoi non configuré" }, { status: 503, headers: cors });
  const response = await fetch("https://api.resend.com/emails", {
    method: "POST", headers: { "Authorization": `Bearer ${resendKey}`, "Content-Type": "application/json" },
    body: JSON.stringify({ from, to: ["profnsi27@gmail.com"], subject: "Nouvelle demande d'accès — BAC NSI", text: `Un élève demande l'accès à la plateforme BAC NSI.\n\nNom : ${profile.full_name || "Non renseigné"}\nEmail : ${user.email || "Non renseigné"}\n\nConnectez-vous au site avec votre compte enseignant, puis ouvrez Administration → Demandes d'accès.` }),
  });
  if (!response.ok) return Response.json({ error: "Échec de l'envoi de l'email" }, { status: 502, headers: cors });
  await admin.from("access_requests").update({ notified_at: new Date().toISOString() }).eq("id", request.id);
  return Response.json({ ok: true }, { headers: cors });
});
