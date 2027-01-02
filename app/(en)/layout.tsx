import type { Metadata, Viewport } from "next";
import "../globals.css";
import RootShell from "@/components/RootShell";
import { metadataRaiz, viewportRaiz } from "@/lib/seo-raiz";

export const metadata: Metadata = metadataRaiz;
export const viewport: Viewport = viewportRaiz;

export default function RootLayoutEn({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return <RootShell lang="en">{children}</RootShell>;
}
