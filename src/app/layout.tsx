import type { Metadata } from "next";
import { headers } from "next/headers";
import { Lora, Roboto_Flex } from "next/font/google";
import "./globals.css";
import { Analytics } from "@vercel/analytics/next";
import InAppBrowserRedirect, {
  PostHogIdentity,
} from "@/components/InAppBrowserRedirect";
import BrowsingPageFade from "@/components/shell/BrowsingPageFade";
import StudentTabBar from "@/components/shell/StudentTabBar";

const lora = Lora({
  subsets: ["latin"],
  variable: "--font-lora",
  display: "swap",
  weight: ["400", "600", "700"],
});

const robotoFlex = Roboto_Flex({
  subsets: ["latin"],
  variable: "--font-roboto-flex",
  display: "swap",
  weight: ["400", "500", "600", "700"],
});

export const metadata: Metadata = {
  title: "Profe Kyle",
  description:
    "Lee y escucha inglés con Profe Kyle. Toca cualquier palabra para ver la traducción y la pronunciación.",
};

export default async function RootLayout({ children }: LayoutProps<"/">) {
  const pathname = (await headers()).get("x-pathname") ?? "";
  const lang =
    pathname.startsWith("/workshop") || pathname.startsWith("/evaluacion") ? "es" : "en";

  return (
    <html
      lang={lang}
      className={`${lora.variable} ${robotoFlex.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        <InAppBrowserRedirect />
        <PostHogIdentity />
        <BrowsingPageFade page={children} tabBar={<StudentTabBar />} />
        <Analytics />
      </body>
    </html>
  );
}
