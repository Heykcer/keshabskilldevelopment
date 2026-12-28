import type { Metadata } from "next";
import type { ReactNode } from "react";
import { buildCmsMetadata, getPublishedCmsPage } from "@/server/cms/queries";

export async function generateMetadata(): Promise<Metadata> {
  const cms = await getPublishedCmsPage("inquire");
  return buildCmsMetadata(cms);
}

export default function InquireLayout({ children }: { children: ReactNode }) {
  return children;
}
