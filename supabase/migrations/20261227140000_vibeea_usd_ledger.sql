alter table public.profiles
  add column if not exists wallet_balance_usd numeric(12,2) not null default 0,
  add column if not exists pending_payout_usd numeric(12,2) not null default 0,
  add column if not exists preferred_payout_method text not null default 'intasend',
  add column if not exists payout_destination text;

alter table public.wallet_transactions
  add column if not exists amount numeric(12,2),
  add column if not exists currency text not null default 'KES',
  add column if not exists amount_usd numeric(12,2),
  add column if not exists payout_method text,
  add column if not exists metadata jsonb not null default '{}'::jsonb;

create unique index if not exists wallet_transactions_provider_ref_uidx
  on public.wallet_transactions (provider_ref)
  where provider_ref is not null;

create or replace function public.settle_tip_tx(
  p_provider_ref text,
  p_amount numeric,
  p_currency text,
  p_amount_usd numeric,
  p_channel_id uuid
)
returns jsonb
language plpgsql
security definer
as $$
declare
  v_tx public.wallet_transactions%rowtype;
  v_creator_id uuid;
  v_fee_usd numeric(12,2);
  v_creator_usd numeric(12,2);
begin
  select * into v_tx
  from public.wallet_transactions
  where provider_ref = p_provider_ref
  for update;

  if not found then
    return jsonb_build_object('status', 'missing');
  end if;

  if v_tx.status = 'completed' then
    return jsonb_build_object('status', 'already_completed');
  end if;

  v_fee_usd := round((p_amount_usd * 0.15)::numeric, 2);
  v_creator_usd := round((p_amount_usd - v_fee_usd)::numeric, 2);

  update public.wallet_transactions
  set status = 'completed',
      amount = p_amount,
      currency = upper(p_currency),
      amount_usd = p_amount_usd,
      amount_kes = case when upper(p_currency) = 'KES' then p_amount else amount_kes end
  where id = v_tx.id;

  select creator_id into v_creator_id
  from public.channels
  where id = coalesce(v_tx.channel_id, p_channel_id);

  if v_creator_id is not null and v_creator_usd > 0 then
    update public.profiles
    set wallet_balance_usd = wallet_balance_usd + v_creator_usd
    where id = v_creator_id;
  end if;

  insert into public.wallet_transactions (
    user_id, channel_id, amount, currency, amount_usd, amount_kes,
    tx_type, provider_ref, status
  )
  values (
    v_creator_id,
    coalesce(v_tx.channel_id, p_channel_id),
    round((p_amount * 0.15)::numeric, 2),
    upper(p_currency),
    v_fee_usd,
    case when upper(p_currency) = 'KES' then round((p_amount * 0.15)::numeric, 2) else 0 end,
    'platform_fee',
    p_provider_ref || '_fee',
    'completed'
  )
  on conflict (provider_ref) do nothing;

  return jsonb_build_object('status', 'settled', 'creator_usd', v_creator_usd, 'fee_usd', v_fee_usd);
end;
$$;
