import type { Metadata } from "next";
import { notFound } from "next/navigation";
import TimelinePage from "@/components/log/TimelinePage";

export const metadata: Metadata = { title: "Timeline" };

export default async function Page({ params }: { params: Promise<{ year: string }> }) {
  const { year } = await params;
  if (!/^\d{4}$/.test(year)) notFound();
  return <TimelinePage year={Number(year)} />;
}
