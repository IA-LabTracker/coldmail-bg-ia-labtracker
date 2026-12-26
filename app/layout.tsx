import "./globals.css";
import type { Metadata, Viewport } from "next";
import { Inter } from "next/font/google";
import { AuthProvider } from "@/contexts/AuthContext";
import { Toaster } from "@/components/ui/sonner";
import { ThemeProvider } from "@/components/ThemeProvider";
import { GuestMode } from "@/components/guest/GuestMode";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Cold Email Pro",
  description: "B2B cold email and LinkedIn automation platform by IA LabTracker",
};

export const viewport: Viewport = {
  // Lets the tab bar reach the bottom edge of phones without a home button.
  viewportFit: "cover",
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f3f5f7" },
    { media: "(prefers-color-scheme: dark)", color: "#0b1119" },
  ],
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={`${inter.className} min-h-screen bg-background`}>
        <ThemeProvider
          attribute="class"
          defaultTheme="system"
          enableSystem={true}
          storageKey="coldmail-theme"
        >
          <AuthProvider>
            <GuestMode>{children}</GuestMode>
            <Toaster />
          </AuthProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
