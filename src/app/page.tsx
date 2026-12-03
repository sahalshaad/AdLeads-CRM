import type { Metadata } from 'next';
import { LandingPage } from '@/components/landing/LandingPage';
import { APP_DESCRIPTION, APP_NAME, APP_TAGLINE } from '@/lib/brand';

export const metadata: Metadata = {
  title: `${APP_NAME} — ${APP_TAGLINE}`,
  description: APP_DESCRIPTION,
  openGraph: {
    title: `${APP_NAME} — ${APP_TAGLINE}`,
    description: APP_DESCRIPTION,
    type: 'website',
    siteName: APP_NAME,
  },
  twitter: {
    card: 'summary_large_image',
    title: `${APP_NAME} — ${APP_TAGLINE}`,
    description: APP_DESCRIPTION,
  },
};

// Public home route: renders the marketing landing page for visitors.
// Logged-in users visiting "/" are redirected to "/leads" by src/proxy.ts.
export default function HomePage() {
  return <LandingPage />;
}
