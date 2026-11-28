import type { Metadata, Viewport } from "next";
import "./globals.css";
import "./accessibility.css";
import {PreferencesProvider} from "@/providers/preferences-provider";
import "./mobile.css";
import "./workspace.css";
import "./violet.css";
import "./messaging-tools.css";
import "./studio.css";
import "./landing.css";
import "./immersive.css";
import "./kinetic.css";
import "./loading-indicator.css";
import { AppThemeProvider } from "@/providers/theme-provider";
import { PushProvider } from "@/providers/push-provider";
import { AppUpdateProvider } from "@/providers/app-update-provider";
import {CallProvider} from "@/providers/call-provider";
import { RealtimeProvider } from "@/providers/realtime-provider";
import { QueryProvider } from "@/providers/query-provider";
import { SiteChrome } from "@/components/layout/site-chrome";
import { NetworkFeedback } from "@/components/ui/network-feedback";
import {OfflineProvider} from "@/providers/offline-provider";
import {ErrorMonitorProvider} from "@/providers/error-monitor-provider";
import {ReleaseGuide} from "@/components/settings/release-guide";
import { ActionDialogHost } from "@/components/ui/action-dialog-host";
import "./code-studio.css";
import "./messaging-studio.css";

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f7f4fc" },
    { media: "(prefers-color-scheme: dark)", color: "#08040f" },
  ],
};
export const metadata: Metadata = {
  manifest: "/manifest.webmanifest",
  appleWebApp: { capable: true, title: "EduNexus", statusBarStyle: "default" },
  title: "EduNexus",
  description: "Classes, exams and coursework.",
  icons: { icon: { url: "/edunexus-mark.png", type: "image/png" }, apple: "/icon-192.png" },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="h-full antialiased" suppressHydrationWarning>
      <head>
        {/* Runs independently of React so stale cached chunks cannot prevent recovery. */}
        <script src="/edunexus-recovery.js" async />
        <script src="/edunexus-login.js" async />
      </head>
      <body className="flex min-h-full flex-col">
        <PreferencesProvider><AppThemeProvider>
          <QueryProvider>
            <OfflineProvider/>
            <ErrorMonitorProvider/>
            <RealtimeProvider />
            <PushProvider />
            <AppUpdateProvider />
            <CallProvider />
            <SiteChrome>{children}</SiteChrome>
            <ReleaseGuide/>
            <NetworkFeedback />
            <ActionDialogHost />
          </QueryProvider>
        </AppThemeProvider></PreferencesProvider>
      </body>
    </html>
  );
}
