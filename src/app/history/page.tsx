import type { Metadata } from "next";
import HistoryPage from "@/components/board/HistoryPage";

export const metadata: Metadata = { title: "Your boards" };

export default function Page() {
  return <HistoryPage />;
}
