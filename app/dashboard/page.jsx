import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import DashboardView from '@/src/views/DashboardView';

export const metadata = {
  title: 'Your Invitations',
  robots: { index: false, follow: false },
};

export default async function DashboardPage({ searchParams }) {
  const supabase = createClient();
  const { data: { user }, error } = await supabase.auth.getUser();

  if (error || !user) {
    const nextParams = new URLSearchParams();
    if (searchParams?.create) nextParams.set('create', String(searchParams.create));
    if (searchParams?.template) nextParams.set('template', String(searchParams.template));
    if (searchParams?.plan) nextParams.set('plan', String(searchParams.plan));
    const nextUrl = nextParams.toString() ? `/dashboard?${nextParams.toString()}` : '/dashboard';
    redirect(`/login?next=${encodeURIComponent(nextUrl)}`);
  }

  // Fetch all invitations for this user
  const { data: invitations } = await supabase
    .from('invitations')
    .select('id, slug, status, plan, extra_live_updates, couple_names, wedding_date, live_updates_used, edit_window_ends_at, published_at, created_at')
    .eq('owner_id', user.id)
    .order('created_at', { ascending: false });

  return <DashboardView invitations={invitations || []} user={{ id: user.id, email: user.email || '' }} />;
}
