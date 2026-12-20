import Link from "next/link";
import { LuArrowLeft } from "react-icons/lu";
import SiteHeader from "@/components/SiteHeader";

/** Page frame shared by the gratitude log and board timelines. */
export default function LogPage({
  eyebrow,
  title,
  intro,
  loading,
  actions,
  composer,
  children,
}: {
  eyebrow: string;
  title: string;
  intro: string;
  loading: boolean;
  /** Buttons under the title. */
  actions?: React.ReactNode;
  /** The box to add an entry, beside the title on wide screens. */
  composer?: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <>
      <SiteHeader />
      <main className="mx-auto max-w-7xl px-4 pb-24 sm:px-6 lg:px-8">
        <div className="animate-rise py-10">
          <Link href="/journal" className="btn-ghost -ml-3 text-muted">
            <LuArrowLeft size={15} /> Journal
          </Link>
          <div className="mt-6 grid items-end gap-8 lg:grid-cols-2">
            <div>
              <p className="eyebrow">{eyebrow}</p>
              <h1 className="mt-3 font-display text-5xl tracking-tight text-balance sm:text-6xl">{title}</h1>
              <p className="mt-3 text-muted">{intro}</p>
              {!loading && actions && <div className="mt-5 flex flex-wrap gap-2">{actions}</div>}
            </div>
            {!loading && composer && (
              <div className="rounded-3xl border border-line bg-surface p-4 ring-accent transition has-[[data-editing]]:ring-3 sm:p-5">
                {composer}
              </div>
            )}
          </div>
        </div>
        {loading ? <div aria-busy="true" className="h-80 animate-pulse rounded-3xl bg-surface-muted" /> : children}
      </main>
    </>
  );
}
