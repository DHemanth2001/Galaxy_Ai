import type { Metadata } from "next";
import { ClerkProvider } from "@clerk/nextjs";
import "./globals.css";

export const metadata: Metadata = {
  title: "NextFlow - AI Workflow Builder",
  description: "Visual workflow builder for LLM workflows",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <ClerkProvider
      appearance={{
        variables: {
          colorPrimary: "#7c3aed",
          colorBackground: "#ffffff",
          colorInputBackground: "#f9fafb",
          colorInputText: "#111827",
        },
      }}
    >
      <html lang="en">
        <body className="antialiased bg-[#f8fafc] text-[#1e293b]">
          {children}
        </body>
      </html>
    </ClerkProvider>
  );
}
