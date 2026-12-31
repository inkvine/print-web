import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { ThemeProvider } from "@/components/theme-provider";
import { ConfirmDialogProvider } from "@/components/confirm-dialog-provider";
import QueryProvider from "../providers/QueryProvider";
import { Toaster } from "@/components/ui/sonner";
import { StagingBanner } from "@/components/staging-banner";
import { BRAND } from "@/lib/business";
import { IS_STAGING } from "@/lib/stage";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: BRAND,
  description: "New and second-hand books from independent stores across Nigeria.",
  // Staging is for testing: none of it belongs in search results.
  ...(IS_STAGING ? { robots: { index: false, follow: false } } : {}),
};


export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased`}
        suppressHydrationWarning
      >
        <QueryProvider>
          <ThemeProvider>
            <ConfirmDialogProvider>
              {children}
              <Toaster />
            </ConfirmDialogProvider>
          </ThemeProvider>
        </QueryProvider>
        <StagingBanner />
      </body>
    </html>
  );
}
