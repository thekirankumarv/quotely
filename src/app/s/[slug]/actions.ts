"use server";

import { acceptSharedQuote } from "@/lib/shared";

export async function acceptQuote(slug: string, name: string) {
  return acceptSharedQuote(slug, name);
}
