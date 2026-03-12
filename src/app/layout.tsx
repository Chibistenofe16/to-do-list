// app/layout.tsx
import SettingsProvider from "../app/pages/components/settingsContext/page";
import { TaskProvider } from "../ContextProvider";
import ToastProvider from "../app/pages/components/toastContext/page";
import ToastContainer from "../app/pages/components/toastContainer/page";
import PWAInstaller from "../app/pages/components/pwaInstaller/page";
import { Providers } from "../app/pages/components/provider";
import type { Viewport } from "next"; // Add this import
import "./globals.css";

// Move themeColor to viewport export
export const viewport: Viewport = {
  themeColor: "#14b8a6",
  // You can also add other viewport settings if needed
  // width: "device-width",
  // initialScale: 1,
};

// Keep all other metadata here (without themeColor)
export const metadata = {
  title: "TaskFlow - Productivity Manager",
  description: "Manage your tasks and boost productivity with TaskFlow",
  manifest: "/manifest.json",
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: "TaskFlow",
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <head>
        <link rel="icon" href="./Taskflow1.png" />
        <link rel="apple-touch-icon" href="/icons/icon-192x192.png" />
        <meta name="apple-mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-status-bar-style" content="default" />
        <meta name="apple-mobile-web-app-title" content="TaskFlow" />
        <meta
          name="description"
          content="Manage your tasks and boost productivity"
        />
        {/* Remove the theme-color meta tag - it will be auto-generated from viewport */}
        <meta name="msapplication-TileColor" content="#14b8a6" />
        <meta name="msapplication-config" content="/browserconfig.xml" />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin="anonymous"
        />
      </head>
      <body>
        <Providers>
          <SettingsProvider>
            <TaskProvider>
              <ToastProvider>
                <div className="app-container">
                  <main className="main-content">{children}</main>
                  <ToastContainer />
                  <PWAInstaller />
                </div>
              </ToastProvider>
            </TaskProvider>
          </SettingsProvider>
        </Providers>
      </body>
    </html>
  );
}
