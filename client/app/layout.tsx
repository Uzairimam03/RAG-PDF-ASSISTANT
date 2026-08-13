import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import {
  ClerkProvider,
  Show,
  SignInButton,
  SignUpButton,
  UserButton,
} from "@clerk/nextjs";

import { ThemeProvider } from "./components/theme-provider";
import ThemeToggle from "./components/theme-toggle";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Chat With PDF | AI Document Assistant",
  description:
    "Ask questions about your PDF documents and get AI-powered answers.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${geistSans.variable} ${geistMono.variable}`}
    >
      <body className="min-h-screen font-sans bg-background text-foreground transition-colors">
        <ClerkProvider>
          <ThemeProvider>
            <header className="sticky top-0 z-50 border-b border-gray-200/80 bg-white/80 backdrop-blur-xl dark:border-white/10 dark:bg-[#0a0a0a]/80">
              <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
                {/* Brand */}
                <div className="flex items-center gap-3">
                  <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-black text-xs font-bold text-white dark:bg-white dark:text-black">
                    AI
                  </div>

                  <div className="hidden sm:block">
                    <h1 className="text-[15px] font-semibold tracking-tight">
                      Chat With PDF
                    </h1>

                    <p className="text-[10px] text-gray-500 dark:text-gray-400">
                      AI Document Assistant
                    </p>
                  </div>
                </div>

                {/* Right side */}
                <div className="flex items-center gap-2">
                  <ThemeToggle />

                  <Show when="signed-out">
                    <SignInButton>
                      <button className="rounded-lg px-3 py-2 text-sm font-medium text-gray-600 transition hover:bg-gray-100 hover:text-gray-900 dark:text-gray-300 dark:hover:bg-white/10 dark:hover:text-white">
                        Sign In
                      </button>
                    </SignInButton>

                    <SignUpButton>
                      <button className="rounded-lg bg-black px-4 py-2 text-sm font-medium text-white shadow-sm transition hover:bg-gray-800 dark:bg-white dark:text-black dark:hover:bg-gray-200">
                        Get Started
                      </button>
                    </SignUpButton>
                  </Show>

                  <Show when="signed-in">
                    <UserButton
                      appearance={{
                        elements: {
                          avatarBox: "h-9 w-9",
                        },
                      }}
                    />
                  </Show>
                </div>
              </div>
            </header>

            <main>{children}</main>
          </ThemeProvider>
        </ClerkProvider>
      </body>
    </html>
  );
}
