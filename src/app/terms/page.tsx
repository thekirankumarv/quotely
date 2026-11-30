import type { Metadata } from "next";
import { CONTACT_EMAIL, LegalPage } from "@/components/LegalPage";

export const metadata: Metadata = { title: "Terms of Service" };

export default function TermsPage() {
  return (
    <LegalPage title="Terms of Service" updated="30 November 2026">
      <section>
        <p>By creating an account or using Quotely you agree to these terms.</p>
      </section>
      <section>
        <h2>The service</h2>
        <p>
          Quotely lets you create and download quotations and invoices for free. The free plan does not store your
          documents or details. Premium accounts, given by us on request, can also store their letterhead, clients,
          items and documents and share them by link. We will tell you before anything you use starts to cost money.
        </p>
      </section>
      <section>
        <h2>Your content</h2>
        <p>
          You own everything you enter. You are responsible for its accuracy, including prices, tax rates, GST numbers
          and the legal content of your documents. Quotely calculates totals and taxes from what you enter, but it is
          not tax or legal advice; check documents before you send them.
        </p>
      </section>
      <section>
        <h2>Acceptable use</h2>
        <ul>
          <li>Use Quotely only for genuine business documents.</li>
          <li>Do not use it to impersonate another business or to create fraudulent invoices.</li>
          <li>Do not attempt to access other accounts or disrupt the service.</li>
        </ul>
        <p>We may suspend accounts that break these rules.</p>
      </section>
      <section>
        <h2>Availability</h2>
        <p>
          We work to keep Quotely available and your data safe, but the service is provided as is, without warranties.
          Keep your own copies of important documents; you can download any document as a PDF at any time.
        </p>
      </section>
      <section>
        <h2>Liability</h2>
        <p>
          To the extent the law allows, we are not liable for indirect losses, lost profits or losses caused by errors
          in the content of your documents.
        </p>
      </section>
      <section>
        <h2>Ending your account</h2>
        <p>
          You can stop using Quotely at any time and ask us to delete your account by emailing{" "}
          <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>.
        </p>
      </section>
      <section>
        <h2>Changes</h2>
        <p>We may update these terms. If a change is significant we will let you know before it takes effect.</p>
      </section>
    </LegalPage>
  );
}
