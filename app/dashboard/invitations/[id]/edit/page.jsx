import { notFound, redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import InvitationEditor from '@/src/components/dashboard/InvitationEditor';
import siteConfig, { getPlanConfig } from '@/lib/siteConfig';
import { PLAN_ORDER_TYPES } from '@/lib/payments/addons';

export const metadata = {
  title: 'Edit Invitation',
  robots: { index: false, follow: false },
};

export default async function EditInvitationPage({ params }) {
  const supabase = createClient();
  const { data: { user }, error } = await supabase.auth.getUser();

  if (error || !user) redirect('/login?from=/dashboard');

  const { id } = params;

  // Fetch invitation (must belong to this user)
  const { data: inv, error: invErr } = await supabase
    .from('invitations')
    .select('*')
    .eq('id', id)
    .eq('owner_id', user.id)
    .single();

  if (invErr || !inv) notFound();

  // Fetch draft data
  const { data: draft } = await supabase
    .from('invitation_drafts')
    .select('data')
    .eq('invitation_id', id)
    .maybeSingle();

  // Fetch guests and paid order status in parallel
  const [guestsRes, { data: paidOrder }] = await Promise.all([
    supabase
      .from('guests')
      .select('id, slug, display_name, max_party_size, delivery_status, sent_at, created_at')
      .eq('invitation_id', id)
      .order('created_at', { ascending: true }),
    supabase
      .from('orders')
      .select('id')
      .eq('invitation_id', id)
      .eq('status', 'paid')
      .in('order_type', PLAN_ORDER_TYPES)
      .limit(1)
      .maybeSingle(),
  ]);

  let guests = guestsRes.data;
  if (guestsRes.error) {
    const fallbackGuests = await supabase
      .from('guests')
      .select('id, slug, display_name, max_party_size, created_at')
      .eq('invitation_id', id)
      .order('created_at', { ascending: true });
    guests = fallbackGuests.data || [];
  }

  const draftData = (draft?.data) || {};
  const planCfg = getPlanConfig(inv.plan);
  const isUnlimitedUpdates = planCfg.liveUpdates === 'unlimited';

  return (
    <InvitationEditor
      invitation={inv}
      initialDraft={draftData}
      initialGuests={guests || []}
      config={{
        plan: planCfg.id,
        planName: planCfg.name,
        planPrice: planCfg.priceInr,
        isPaid: Boolean(paidOrder),
        windowMonths: planCfg.windowMonths,
        isUnlimitedUpdates,
        namedLinksIncluded: planCfg.namedLinks + (inv.extra_named_links || 0),
        liveUpdatesIncluded: isUnlimitedUpdates
          ? null
          : Number(planCfg.liveUpdates) + (inv.extra_live_updates || 0),
        domain: siteConfig.domain,
        whatsappNumber: siteConfig.whatsappNumber,
        draftPreviewToken: inv.draft_preview_token || null,
        paymentsEnabled: process.env.PAYMENTS_ENABLED === 'true',
        linksPacks: siteConfig.addons.linksPacks,
        updatesPacks: siteConfig.addons.updatesPacks,
      }}
    />
  );
}
