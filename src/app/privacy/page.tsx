import type { Metadata } from "next";
import { CONTACT_EMAIL, LegalPage } from "@/components/LegalPage";

export const metadata: Metadata = { title: "Privacy Policy" };

export default function PrivacyPage() {
  return (
    <LegalPage title="Privacy Policy" updated="30 November 2026">
      <section>
        <p>
          Quotely helps businesses create quotations and invoices. This policy explains what we collect, why, and the
          choices you have. We keep it short because we collect very little.
        </p>
      </section>
      <section>
        <h2>What we collect</h2>
        <ul>
          <li>
            <strong>Account details:</strong> your email address and, if you sign in with Google, your name and profile
            picture as provided by Google.
          </li>
          <li>
            <strong>Business content you enter (Premium):</strong> letterhead details, logo, signature, bank details,
            items, clients, quotations and invoices. On the free plan this stays in your browser and is never sent to
            us.
          </li>
          <li>
            <strong>Premium requests:</strong> the name, phone number and message you send when you ask for Premium.
          </li>
          <li>
            <strong>Share link activity:</strong> how many times a shared document was opened, when it was last opened,
            and the name a client enters when accepting a quotation.
          </li>
        </ul>
      </section>
      <section>
        <h2>How we use it</h2>
        <p>
          Only to run the service: to sign you in, store and display your documents, and show them to the people you
          share a link with. We do not sell your data, show advertising or use your content to train models.
        </p>
      </section>
      <section>
        <h2>Google sign-in</h2>
        <p>
          When you continue with Google we receive your name, email address and profile picture. We use them only to
          create and identify your account. We do not request access to your Gmail, Drive, contacts or any other Google
          data.
        </p>
      </section>
      <section>
        <h2>Where it is stored</h2>
        <p>
          Data is stored with Supabase (database and authentication) and the app is served by Vercel. Both act as our
          processors. Access to your workspace is restricted to your account by row-level security in the database.
        </p>
      </section>
      <section>
        <h2>Shared documents</h2>
        <p>
          A share link lets anyone who has it view and download that document. You can turn a link off at any time from
          the editor, after which it stops working.
        </p>
      </section>
      <section>
        <h2>Cookies</h2>
        <p>We use only the cookies needed to keep you signed in. There are no tracking or advertising cookies.</p>
      </section>
      <section>
        <h2>Your choices</h2>
        <p>
          You can edit or delete your items, clients and documents at any time. To delete your account and all of its
          data, email <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a> from the address you sign in with and we
          will remove it within 30 days.
        </p>
      </section>
      <section>
        <h2>Contact</h2>
        <p>
          Questions about this policy: <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>.
        </p>
      </section>
    </LegalPage>
  );
}
