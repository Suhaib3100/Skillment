import type React from "react"
import type { Metadata } from "next"
import "./globals.css"
import { ThemeProvider } from "@/components/theme-provider"

export const metadata: Metadata = {
  title: "Skillment Assessment Platform",
  description: "Secure AI-Powered Proctored Examination Portal",
  icons: {
    icon: "/favicon.ico",
  },
    generator: 'v0.dev'
}

/**
 * Root layout component that provides the document HTML structure, global meta tags, and theme context.
 *
 * Renders an <html> element with language and hydration-warning suppression, a <head> containing viewport,
 * robots, and referrer meta tags, and a <body> that wraps `children` with the ThemeProvider configured to
 * apply theming via a CSS class, default to dark, disable system theme detection, and disable transitions on change.
 *
 * @param children - Content rendered inside the document body and wrapped by the ThemeProvider
 * @returns The complete HTML document structure containing the provided `children`
 */
export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <meta name="robots" content="noindex, nofollow" />
        <meta name="referrer" content="no-referrer" />
      </head>
      <body suppressHydrationWarning>
        <ThemeProvider attribute="class" defaultTheme="dark" enableSystem={false} disableTransitionOnChange>
          {children}
        </ThemeProvider>
      </body>
    </html>
  )
}