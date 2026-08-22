import type { Metadata } from "next";
import { ClerkProvider } from "@clerk/nextjs";
import { AppChrome } from "@/components/app-chrome";
import "./globals.css";
import "./expanded.css";

export const metadata: Metadata = { title: "SkyBox — Your screen. Your stories. Your world.", description: "Premium movies, series and live entertainment." };

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const content=<>{children}<AppChrome/></>;
  return <html lang="en"><body>{process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY?<ClerkProvider>{content}</ClerkProvider>:content}</body></html>;
}
