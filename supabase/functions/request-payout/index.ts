import { serve } from "https://deno.land/std@0.224.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  if (req.method !== "POST") return new Response("Method not allowed", { status: 405, headers: corsHeaders });

  const authHeader = req.headers.get("Authorization");
  if (!authHeader) {
    return new Response(JSON.stringify({ error: "Missing auth header" }), { status: 401, headers: corsHeaders });
  }

  const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
  const anonKey = Deno.env.get("SUPABASE_ANON_KEY")!;
  const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;

  const userClient = createClient(supabaseUrl, anonKey, {
    global: { headers: { Authorization: authHeader } },
  });
  const { data: { user }, error: userError } = await userClient.auth.getUser();
  if (userError || !user) {
    return new Response(JSON.stringify({ error: "Unauthorized" }), { status: 401, headers: corsHeaders });
  }

  const { amountUsd, method = "intasend", destination, currency = "USD" } = await req.json();
  const amount = Number(amountUsd);
  const payoutMethod = String(method).toLowerCase();

  if (!amount || amount < 10 || !destination || !["intasend", "paypal"].includes(payoutMethod)) {
    return new Response(
      JSON.stringify({ error: "Invalid payout request (min $10, method intasend or paypal)" }),
      { status: 400, headers: corsHeaders }
    );
  }

  const admin = createClient(supabaseUrl, serviceKey);

  const { data: profile, error: profErr } = await admin
    .from("profiles")
    .select("wallet_balance_usd, pending_payout_usd")
    .eq("id", user.id)
    .single();

  if (profErr || !profile) {
    return new Response(JSON.stringify({ error: "Profile not found" }), { status: 404, headers: corsHeaders });
  }

  const available = Number(profile.wallet_balance_usd ?? 0);
  if (amount > available) {
    return new Response(JSON.stringify({ error: "Insufficient USD balance" }), { status: 400, headers: corsHeaders });
  }

  const newAvailable = Number((available - amount).toFixed(2));
  const newPending = Number((Number(profile.pending_payout_usd ?? 0) + amount).toFixed(2));

  const { error: lockErr } = await admin
    .from("profiles")
    .update({
      wallet_balance_usd: newAvailable,
      pending_payout_usd: newPending,
      preferred_payout_method: payoutMethod,
      payout_destination: destination,
    })
    .eq("id", user.id)
    .gte("wallet_balance_usd", amount);

  if (lockErr) {
    return new Response(JSON.stringify({ error: "Could not lock balance" }), { status: 409, headers: corsHeaders });
  }

  const trackingRef = `payout_${user.id.slice(0, 8)}_${crypto.randomUUID()}`;

  if (payoutMethod === "paypal") {
    await admin.from("wallet_transactions").insert({
      user_id: user.id,
      amount: amount,
      currency: "USD",
      amount_usd: amount,
      amount_kes: 0,
      tx_type: "payout_requested",
      payout_method: "paypal",
      provider_ref: trackingRef,
      status: "pending_review",
      metadata: { destination },
    });

    return new Response(
      JSON.stringify({
        status: "pending_review",
        method: "paypal",
        amount_usd: amount,
        destination,
        provider_ref: trackingRef,
      }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }

  const secretKey = Deno.env.get("INTASEND_SECRET_KEY")!;
  const isSandbox = (Deno.env.get("INTASEND_ENV") ?? "sandbox") === "sandbox";
  const baseUrl = isSandbox ? "https://sandbox.intasend.com" : "https://payment.intasend.com";

  const isRes = await fetch(`${baseUrl}/api/v1/send-money/initiate/`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${secretKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      currency: String(currency).toUpperCase(),
      provider: "MPESA-B2C",
      transactions: [
        {
          account: String(destination).replace(/\D/g, ""),
          amount: amount,
          narrative: "VibeEA Creator Payout",
        },
      ],
    }),
  });

  const isData = await isRes.json();
  if (!isRes.ok) {
    await admin
      .from("profiles")
      .update({
        wallet_balance_usd: available,
        pending_payout_usd: Number(profile.pending_payout_usd ?? 0),
      })
      .eq("id", user.id);

    return new Response(
      JSON.stringify({ error: "IntaSend payout init failed", details: isData }),
      { status: 502, headers: corsHeaders }
    );
  }

  const providerRef = isData?.tracking_id ?? trackingRef;

  await admin.from("wallet_transactions").insert({
    user_id: user.id,
    amount: amount,
    currency: String(currency).toUpperCase(),
    amount_usd: amount,
    amount_kes: 0,
    tx_type: "payout_sent",
    payout_method: "intasend",
    provider_ref: providerRef,
    status: "processing",
    metadata: { destination, raw_status: isData?.status ?? "initiated" },
  });

  return new Response(
    JSON.stringify({
      status: "processing",
      method: "intasend",
      amount_usd: amount,
      destination,
      provider_ref: providerRef,
    }),
    { headers: { ...corsHeaders, "Content-Type": "application/json" } }
  );
});
