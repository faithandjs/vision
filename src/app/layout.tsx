import type { Metadata, Viewport } from "next";
import Providers from "@/context/Providers";
import { themeInitScript } from "@/context/ThemeProvider";
import { fontVariables } from "./fonts";
import "./globals.css";

export const metadata: Metadata = {
  title: { default: "enVision", template: "%s · enVision" },
  description: "Pin your goals, picture them, and check them off as the year unfolds.",
  appleWebApp: { capable: true, title: "enVision", statusBarStyle: "default" },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f1e8c7" },
    { media: "(prefers-color-scheme: dark)", color: "#161910" },
  ],
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={fontVariables} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
      </head>
      <body>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
