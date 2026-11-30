import Link from "next/link";
import { LogoMark } from "@/components/Logo";

export default function NotFound() {
  return (
    <main className="desk grid min-h-dvh place-items-center px-5">
      <div className="max-w-sm rounded-(--radius-panel) bg-panel p-8 text-center shadow-(--shadow-sheet)">
        <div className="flex justify-center">
          <LogoMark size={36} />
        </div>
        <h1 className="mt-5 text-xl font-semibold">This page isn’t available</h1>
        <p className="mt-2 text-sm leading-relaxed text-ink-2">
          If someone sent you a document link, it may have been turned off or replaced. Ask the sender for a new link.
        </p>
        <Link
          href="/"
          className="mt-6 inline-flex h-10 items-center rounded-(--radius-control) bg-blueprint px-4 text-sm font-medium text-white hover:bg-blueprint-deep"
        >
          Go to Quotely
        </Link>
      </div>
    </main>
  );
}
