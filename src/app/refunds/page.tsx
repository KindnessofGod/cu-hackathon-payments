import LegalPage from "@/components/legal/LegalPage";
import { legal } from "@/lib/legalContent";
import type { Metadata } from "next";

export const metadata: Metadata = { title: legal.refunds.title + " | Pay Alone" };

export default function Page() {
  return <LegalPage page={legal.refunds} />;
}
