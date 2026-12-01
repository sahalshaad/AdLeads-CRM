import { redirect } from 'next/navigation';
import { isSupabaseConfigured } from '@/lib/supabase/config';
import { SetupRequiredBanner } from '@/components/SetupRequiredBanner';

// Home route: sends users straight to /leads (middleware/proxy redirects to /login if signed out).
// If Supabase environment variables are not set up yet, shows a helpful setup guide instead.
export default function HomePage() {
  if (!isSupabaseConfigured()) {
    return <SetupRequiredBanner />;
  }

  redirect('/leads');
}
