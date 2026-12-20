import type { Metadata } from "next";
import { notFound } from "next/navigation";
import BoardPage from "@/components/board/BoardPage";

export const metadata: Metadata = { title: "Past board" };

export default async function Page({ params }: { params: Promise<{ year: string }> }) {
  const { year } = await params;
  if (!/^\d{4}$/.test(year)) notFound();
  return <BoardPage year={Number(year)} />;
}
