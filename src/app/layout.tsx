import type { Metadata } from 'next'
import { Inter } from 'next/font/google'
import './globals.css'
import StoryblokProvider from '@/app/StoryblokProvider'

const inter = Inter({
  variable: '--font-inter',
  subsets: ['latin'],
})

export const metadata: Metadata = {
  title: 'Storyblok Business Blueprint',
  description: 'Business website built with Next.js and Storyblok, deployed on Vercel',
  icons: {
    icon: [{ url: '/favicon.svg', type: 'image/svg+xml' }],
  },
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <StoryblokProvider>
      <html lang="en">
        <body className={`${inter.className} antialiased`}>{children}</body>
      </html>
    </StoryblokProvider>
  )
}
