import type { Metadata } from "next";
import type { ReactNode } from "react";
import { SiteHeader } from "@/components/layout/site-header";
import { WorkspaceNavigation } from "@/components/layout/workspace-navigation";
import { DbStatusBanner } from "@/components/common/db-status-banner";
import "./globals.css";

export const metadata: Metadata = {
  title: "FreelanceFlow — Freelance Project & Client Management Platform",
  description:
    "A clean, minimal, functional full-stack personal workspace for freelancers.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="bg-white text-neutral-900 antialiased min-h-screen">
        <DbStatusBanner />
        <div className="app-shell">
          <SiteHeader />
          <WorkspaceNavigation />
          <main className="app-content py-6">{children}</main>
          <footer className="site-footer border-t border-neutral-200 pt-6 mt-12 text-xs text-neutral-400 text-center">
            FreelanceFlow · Minimal Freelance Workspace · Built with Next.js App Router
          </footer>
        </div>
      </body>
    </html>
  );
}
