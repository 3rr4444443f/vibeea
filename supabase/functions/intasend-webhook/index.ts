import { serve } from "https://deno.land/std@0.224.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

serve(async (req) => {
  if (req.method !== "POST") return new Response("Method not allowed", { status: 405 });

  const expectedChallenge = Deno.env.get("INTASEND_WEBHOOK_CHALLENGE");
  const body = await req.json();

  if (expectedChallenge && body?.challenge !== expectedChallenge) {
    return new Response("Invalid challenge", { status: 401 });
  }

  const invoiceId = body?.invoice_id;
  const state = String(body?.state ?? "").toUpperCase();
  const apiRef = String(body?.api_ref ?? "");
  const currency = String(body?.currency ?? "KES").toUpperCase();
  const value = Number(body?.value ?? 0);

  const supabase = createClient(
    Deno.env.get("SUPABASE_URL")!,
    Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!
  );

  const { data: tx } = await supabase
    .from("wallet_transactions")
    .select("*")
    .eq("provider_ref", invoiceId)
    .maybeSingle();

  if (!tx) return new Response(JSON.stringify({ ok: true, ignored: true }), { status: 200 });

  if (state === "COMPLETE" || state === "COMPLETED") {
    if (tx.status !== "completed" && value > 0) {
      const platformFee = Number((value * 0.15).toFixed(2));
      const creatorShare = Number((value - platformFee).toFixed(2));

      await supabase
        .from("wallet_transactions")
        .update({
          status: "completed",
          amount: value,
          currency,
          amount_kes: currency === "KES" ? value : tx.amount_kes,
        })
        .eq("id", tx.id);

      const channelId = tx.channel_id ?? apiRef.split("_")[1];
      if (channelId) {
        const { data: ch } = await supabase
          .from("channels")
          .select("creator_id")
          .eq("id", channelId)
          .maybeSingle();

        if (ch?.creator_id) {
          await supabase.rpc("credit_creator_wallet", {
            p_creator_id: ch.creator_id,
            p_amount: creatorShare,
          });
        }

        await supabase.from("wallet_transactions").insert({
          user_id: ch?.creator_id ?? null,
          channel_id: channelId,
          amount: platformFee,
          amount_kes: currency === "KES" ? platformFee : 0,
          currency,
          tx_type: "platform_fee",
          provider_ref: `${invoiceId}_fee`,
          status: "completed",
        });

        await supabase.from("chat_messages").insert({
          channel_id: channelId,
          username: "VibeEA Tip",
          role: "system",
          body: `Tipped ${currency} ${value}`,
          msg_type: "tip",
          tip_amount_kes: currency === "KES" ? value : 0,
        });
      }
    }
  } else if (state === "FAILED") {
    await supabase.from("wallet_transactions").update({ status: "failed" }).eq("id", tx.id);
  }

  return new Response(JSON.stringify({ ok: true }), { status: 200 });
});
