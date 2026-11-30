import type { Metadata } from "next";
import { headers } from "next/headers";
import { notFound } from "next/navigation";
import QRCode from "qrcode";
import { Suspense } from "react";
import { getSharedDoc, recordView } from "@/lib/shared";
import { SharedView } from "./SharedView";

export const metadata: Metadata = {
  title: "Shared document",
  robots: { index: false, follow: false },
};

export default function SharePage({ params }: PageProps<"/s/[slug]">) {
  return (
    <Suspense fallback={<div className="desk min-h-dvh" />}>
      <Shared params={params} />
    </Suspense>
  );
}

async function Shared({ params }: { params: PageProps<"/s/[slug]">["params"] }) {
  const { slug } = await params;
  const doc = await getSharedDoc(slug);
  if (!doc) notFound();

  const host = (await headers()).get("host");
  const protocol = host?.startsWith("localhost") ? "http" : "https";
  const [qr] = await Promise.all([
    QRCode.toDataURL(`${protocol}://${host}/s/${slug}`, { margin: 0, width: 192, color: { dark: "#18202f" } }),
    recordView(slug),
  ]);

  return <SharedView doc={doc} slug={slug} qr={qr} />;
}
