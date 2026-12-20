import type { Metadata } from "next";
import GratitudePage from "@/components/log/GratitudePage";

export const metadata: Metadata = { title: "Gratitude log" };

export default function Page() {
  return <GratitudePage />;
}
