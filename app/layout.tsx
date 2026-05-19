import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import './globals.css';
import { AuthProvider } from '@/lib/auth-context';
import { Toaster } from '@/components/ui/sonner';
import { PWARegister } from '@/components/pwa-register';

const inter = Inter({ subsets: ['latin'], variable: '--font-inter' });

export const metadata: Metadata = {
  metadataBase: new URL('https://movewithgrace.app'),
  title: {
    default: 'Move With Grace | Christian Wellness, Prayer & Spiritual Fitness',
    template: '%s | Move With Grace',
  },
  description: 'Move With Grace is a modern Christian wellness platform for movement, spirituality, prayer, emotional wellness, reflection, and peaceful fitness. Mind. Body. Spirit. All in His Grace.',
  keywords: [
    'Christian wellness app',
    'Christian fitness app',
    'prayer app',
    'audio prayer app',
    'spiritual wellness',
    'Christian meditation',
    'faith and fitness',
    'movement and spirituality',
    'prayer wall',
    'Christian encouragement',
    'modern Christian app',
    'Move With Grace',
    'spiritual fitness',
    'faith-based wellness',
  ],
  authors: [{ name: 'Move With Grace' }],
  creator: 'Move With Grace',
  publisher: 'Move With Grace',
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-video-preview': -1,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },
  openGraph: {
    type: 'website',
    locale: 'en_US',
    url: 'https://movewithgrace.app',
    siteName: 'Move With Grace',
    title: 'Move With Grace | Christian Wellness, Prayer & Spiritual Fitness',
    description: 'Move With Grace is a modern Christian wellness platform for movement, spirituality, prayer, emotional wellness, reflection, and peaceful fitness.',
    images: [
      {
        url: 'https://images.pexels.com/photos/355429/pexels-photo-355429.jpeg?auto=compress&cs=tinysrgb&w=1200',
        width: 1200,
        height: 630,
        alt: 'Move With Grace - Mind. Body. Spirit.',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Move With Grace | Christian Wellness, Prayer & Spiritual Fitness',
    description: 'A modern Christian wellness platform for movement, spirituality, prayer, and peaceful fitness.',
    images: ['https://images.pexels.com/photos/355429/pexels-photo-355429.jpeg?auto=compress&cs=tinysrgb&w=1200'],
    creator: '@movewithgrace',
  },
  manifest: '/manifest.json',
};


export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={inter.variable}>
      <head>
        <meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1" />
        <meta name="theme-color" content="#d4a843" />
        <meta name="apple-mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-status-bar-style" content="default" />
        <meta name="apple-mobile-web-app-title" content="Move With Grace" />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,400;0,600;0,700;1,400;1,600&family=Inter:wght@300;400;500;600&display=swap"
          rel="stylesheet"
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              '@context': 'https://schema.org',
              '@type': 'WebApplication',
              name: 'Move With Grace',
              description: 'A modern Christian wellness platform for movement, spirituality, prayer, emotional wellness, reflection, and peaceful fitness.',
              url: 'https://movewithgrace.app',
              applicationCategory: 'HealthApplication',
              operatingSystem: 'Web, iOS, Android',
              offers: {
                '@type': 'Offer',
                price: '2.75',
                priceCurrency: 'USD',
                priceValidUntil: '2025-12-31',
              },
            }),
          }}
        />
      </head>
      <body className="font-sans antialiased">
        <AuthProvider>
          <PWARegister />
          {children}
          <Toaster position="top-center" />
        </AuthProvider>
      </body>
    </html>
  );
}
