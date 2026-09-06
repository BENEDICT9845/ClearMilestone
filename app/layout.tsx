import type { Metadata } from 'next';
import './globals.css';

const metadataBase = new URL(process.env.URL ?? 'https://clearmilestone-mvp.benedict-prajwal.chatgpt.site');

export const metadata: Metadata = {
  metadataBase,
  title: 'ClearMilestone — Make every milestone invoice provably ready',
  description: 'Payment-readiness software for project-based exporters. Turn contracts and project evidence into executable milestone workflows and audit-ready invoice packages.',
  openGraph: {
    title: 'ClearMilestone — Make every milestone invoice provably ready',
    description: 'The payment-readiness layer for complex, milestone-based B2B projects.',
    type: 'website',
    images: [{ url: '/og.png', width: 1733, height: 909, alt: 'ClearMilestone payment-readiness workspace.' }],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'ClearMilestone — Make every milestone invoice provably ready',
    description: 'The payment-readiness layer for complex, milestone-based B2B projects.',
    images: ['/og.png'],
  },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body>{children}</body></html>;
}
