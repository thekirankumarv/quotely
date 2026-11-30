"use server";

import nodemailer from "nodemailer";
import { CONTACT_EMAIL } from "@/components/LegalPage";
import { cleanPremiumRequest, type PremiumRequest } from "@/lib/premium";
import { adminClient, serverClient } from "@/lib/supabase/server";

const EMAIL_COOLDOWN_MS = 10 * 60 * 1000;

export async function requestPremium(input: PremiumRequest) {
  const { data: auth } = await (await serverClient()).auth.getUser();
  if (!auth.user?.email) throw new Error("Sign in again.");
  const request = cleanPremiumRequest(input);
  const db = adminClient();

  const { data: previous } = await db
    .from("premium_requests")
    .select("created_at")
    .eq("user_id", auth.user.id)
    .maybeSingle();
  const { error } = await db
    .from("premium_requests")
    .upsert({ user_id: auth.user.id, email: auth.user.email, ...request, created_at: new Date().toISOString() });
  if (error) throw new Error("Could not send your request. Try again.");

  const recent = previous && Date.now() - new Date(previous.created_at).getTime() < EMAIL_COOLDOWN_MS;
  if (!recent) await notify(auth.user.email, request);
}

async function notify(email: string, { name, phone, message }: PremiumRequest) {
  const password = process.env.GMAIL_APP_PASSWORD;
  if (!password) return;
  try {
    await nodemailer.createTransport({ service: "gmail", auth: { user: CONTACT_EMAIL, pass: password } }).sendMail({
      from: `Quotely <${CONTACT_EMAIL}>`,
      to: CONTACT_EMAIL,
      replyTo: email,
      subject: `Premium request from ${name || email}`,
      text: [`Email: ${email}`, `Name: ${name || "-"}`, `Phone: ${phone || "-"}`, "", message || "(no message)"].join(
        "\n",
      ),
    });
  } catch (e) {
    console.error("premium request email failed", e);
  }
}
