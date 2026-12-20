import type { Metadata } from "next";
import { notFound } from "next/navigation";
import EditBoard from "@/components/editor/EditBoard";

export const metadata: Metadata = { title: "Edit board" };

export default async function Page({ params }: { params: Promise<{ year: string }> }) {
  const { year } = await params;
  if (!/^\d{4}$/.test(year)) notFound();
  return <EditBoard year={Number(year)} />;
}
