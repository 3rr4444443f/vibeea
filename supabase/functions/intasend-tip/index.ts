import { serve } from "https://deno.land/std@0.224.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const COUNTRY_CONFIG: Record<
  string,
  { currencies: string[]; defaultCurrency: string; dialCode: string }
> = {
  KE: { currencies: ["KES", "USD"], defaultCurrency: "KES", dialCode: "254" },
  UG: { currencies: ["UGX"], defaultCurrency: "UGX", dialCode: "256" },
  TZ: { currencies: ["TZS"], defaultCurrency: "TZS", dialCode: "255" },
  RW: { currencies: ["RWF"], defaultCurrency: "RWF", dialCode: "250" },
  CD: { currencies: ["CDF", "USD"], defaultCurrency: "CDF", dialCode: "243" },
};

function normalizePhone(phone: string, dialCode: string): string {
  const digits = phone.replace(/\D/g, "");
  if (digits.startsWith("0")) return `${dialCode}${digits.slice(1)}`;
  return digits;
}

serve(async (req) => {
  if (req.method !== "POST") return new Response("Method not allowed", { status: 405 });

  const {
    channelId,
    username = "Supporter",
    amount,
    phone,
    country = "KE",
    currency,
    message = "Big vibes!",
    clipperRef = null,
  } = await req.json();

  const code = String(country).toUpperCase();
  const cfg = COUNTRY_CONFIG[code];
  const numericAmount = Number(amount);

  if (!channelId || !numericAmount || numericAmount <= 0) {
    return new Response(JSON.stringify({ error: "Invalid tip payload" }), { status: 400 });
  }

  const secretKey = Deno.env.get("INTASEND_SECRET_KEY")!;
  const isSandbox = (Deno.env.get("INTASEND_ENV") ?? "sandbox") === "sandbox";
  const baseUrl = isSandbox ? "https://sandbox.intasend.com" : "https://payment.intasend.com";
  const apiRef = `vibeea_${channelId}_${crypto.randomUUID()}`;

  // Unsupported/global countries -> return checkout fallback hint for frontend
  if (!cfg || !phone) {
    return new Response(
      JSON.stringify({
        status: "fallback_checkout",
        country: code,
        currency: currency || "USD",
        api_ref: apiRef,
      }),
      { headers: { "Content-Type": "application/json" } }
    );
  }

  const chosenCurrency = cfg.currencies.includes(String(currency).toUpperCase())
    ? String(currency).toUpperCase()
    : cfg.defaultCurrency;

  const phoneNumber = normalizePhone(phone, cfg.dialCode);
  const isKeMpesa = code === "KE" && chosenCurrency === "KES";

  const endpoint = isKeMpesa
    ? `${baseUrl}/api/v1/payment/mpesa-stk-push/`
    : `${baseUrl}/api/v1/payment/intasend-xb-push/`;

  const payload = isKeMpesa
    ? {
        amount: numericAmount,
        phone_number: phoneNumber,
        api_ref: apiRef,
        narrative: message,
      }
    : {
        amount: numericAmount,
        currency: chosenCurrency,
        country: code,
        phone_number: phoneNumber,
        api_ref: apiRef,
        narrative: message,
      };

  const res = await fetch(endpoint, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${secretKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(payload),
  });

  const data = await res.json();
  if (!res.ok) {
    return new Response(JSON.stringify({ error: "IntaSend init failed", details: data }), { status: 502 });
  }

  const invoiceId = data?.invoice?.invoice_id ?? data?.id ?? apiRef;

  const supabase = createClient(
    Deno.env.get("SUPABASE_URL")!,
    Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!
  );

  await supabase.from("wallet_transactions").insert({
    user_id: null,
    channel_id: channelId,
    amount_kes: chosenCurrency === "KES" ? numericAmount : 0,
    amount: numericAmount,
    currency: chosenCurrency,
    tx_type: "tip_received",
    provider_ref: invoiceId,
    status: "pending",
  });

  return new Response(
    JSON.stringify({
      status: "pending",
      invoice_id: invoiceId,
      api_ref: apiRef,
      country: code,
      currency: chosenCurrency,
      clipper_ref: clipperRef,
      username,
      message,
    }),
    { headers: { "Content-Type": "application/json" } }
  );
});
