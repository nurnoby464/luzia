import type { Metadata } from "next";
import {
  Geist,
  Geist_Mono,
  Source_Sans_3,
  Playwrite_DK_Uloopet_Guides,
} from "next/font/google";
import "./globals.css";

import Header from "./components/Header";
import PageTransition from "./components/PageTransition";
import Footer from "./components/Footer";
import SocialBar from "./components/SocialBar";
import ConditionalLayout from "./components/ConditionalLayout";
import ReduxProvider from "./components/ReduxProvider";
import ToastProvider from "./components/Toastprovider";
import { Suspense } from "react";
import { TopProgressBar } from "@/lib/shared/loader/Topprogressbar";
import AppInitializer from "./components/AppInitializer";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

// ✅ Source Sans (OK with subsets)
const sourceSans = Source_Sans_3({
  subsets: ["latin"],
  variable: "--font-source-sans",
});

// ✅ Playwrite (NO subsets here)
const playwrite = Playwrite_DK_Uloopet_Guides({
  weight: "400",
  variable: "--font-playwrite",
  // adjustFontFallback:false
});

export const metadata: Metadata = {
  title: "Rupbaan",
  description: "Fashion eCommerce Website",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body
        className={`${geistSans.variable} ${geistMono.variable} ${sourceSans.variable} ${playwrite.variable} antialiased`}
      >
        {/* <Header /> */}
        <ReduxProvider>
           <AppInitializer />
          {/* <Suspense fallback={null}>
            <TopProgressBar></TopProgressBar>
          </Suspense> */}
          <ToastProvider></ToastProvider>
          {/* <SocialBar /> */}
          <main className=" overflow-hidden">
            <ConditionalLayout>
              <PageTransition>{children}</PageTransition>
            </ConditionalLayout>
          </main>
          {/* <Footer /> */}
        </ReduxProvider>
      </body>
    </html>
  );
}
