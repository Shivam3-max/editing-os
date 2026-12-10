import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono, Kalam } from "next/font/google";
import Script from "next/script";
import "./globals.css";

const geist = Geist({ subsets: ["latin"], variable: "--font-geist" });
const geistMono = Geist_Mono({ subsets: ["latin"], variable: "--font-geist-mono" });
const kalam = Kalam({ subsets: ["latin"], weight: ["400", "700"], variable: "--font-kalam" });

export const metadata: Metadata = {
  metadataBase: new URL("https://editing-os.relytask.com"),
  title: "RelyTask Editing OS — Claude becomes your video editor",
  description:
    "Turn Claude into your video editor. Edit 10–15 videos a day: Setup Kit for Mac & Windows, 970+ copy-paste prompts, caption, effect, look and sound libraries with live previews. ₹1,499 one-time.",
  openGraph: {
    title: "RelyTask Editing OS",
    description: "Claude becomes your video editor. 10–15 finished videos a day. ₹1,499 one-time.",
    images: ["/media/posters/eos-kinetic.jpg"],
  },
  icons: { icon: "/brand/relytask-icon.png" },
};

export const viewport: Viewport = { themeColor: "#f6f2ea" };

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${geist.variable} ${geistMono.variable} ${kalam.variable}`} suppressHydrationWarning>
      <body className="min-h-full">
        <Script id="motion-flag" strategy="beforeInteractive">{`(function(){try{if(!matchMedia('(prefers-reduced-motion: reduce)').matches&&'IntersectionObserver' in window){var d=document.documentElement;d.classList.add('js');setTimeout(function(){if(!window.__motion){d.classList.remove('js')}},12000)}}catch(e){}})();`}</Script>
        {children}
      </body>
    </html>
  );
}
