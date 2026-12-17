import type { Metadata } from "next";
import React, { Suspense } from "react";
import { ThemeProvider } from "@/components/refine-ui/theme/theme-provider";
import { RefineContext } from "./_refine_context";
import "./globals.css";

export const metadata: Metadata = {
  title: "QuinTeriors Admin",
  description: "QuinTeriors admin dashboard generated with Refine",
  icons: {
    icon: "/favicon.ico",
  },
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body>
        <ThemeProvider>
          <Suspense>
            <RefineContext>{children}</RefineContext>
          </Suspense>
        </ThemeProvider>
      </body>
    </html>
  );
}
