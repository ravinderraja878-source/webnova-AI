import type { Metadata } from "next";
import "./globals.css";
import { AppProvider } from "@/components/AppContext";

export const metadata: Metadata = {
  title: "Webnova AI - Full-Stack SaaS Application & Website Builder",
  description: "Create complete production-ready websites and full-stack web applications from natural language prompts, instantly.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className="h-full dark antialiased"
    >
      <body className="min-h-full flex flex-col bg-slate-950 text-slate-100 font-sans">
        <AppProvider>
          {children}
        </AppProvider>
      </body>
    </html>
  );
}
