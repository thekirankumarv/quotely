import type { CSSProperties, ReactNode } from "react";
import { docTitle, formatDate } from "@/lib/format";
import { amountInWords, computeTotals, formatMoney, lineAmount } from "@/lib/money";
import type { Brand, DocData, DocKind, DocStatus, Line } from "@/lib/types";
import styles from "./Document.module.css";

export type DocumentProps = {
  kind: DocKind;
  number: string;
  data: DocData;
  brand: Brand;
  status?: DocStatus;
  acceptedName?: string | null;
  acceptedAt?: string | null;
  qr?: string;
  watermark?: string;
};

const FONT_VARS: Record<Brand["font"], string> = {
  plex: "var(--font-plex)",
  manrope: "var(--font-manrope)",
  newsreader: "var(--font-newsreader)",
};

export function Document(props: DocumentProps) {
  const { brand, data } = props;
  const style = {
    "--accent": brand.accent,
    "--doc-font": FONT_VARS[brand.font] ?? FONT_VARS.plex,
  } as CSSProperties;
  const annexureLines = data.annexure.lines.filter((l) => l.name.trim());

  return (
    <div className={`${styles.root} ${styles[brand.layout] ?? styles.studio}`} style={style}>
      <section className={styles.sheet} data-sheet aria-label={`${docTitle(props.kind)} ${props.number}`}>
        <Letterhead brand={brand} />
        <TitleBlock {...props} />
        <Body {...props} />
        <Footer brand={brand} qr={props.qr} />
        {props.watermark && <Watermark text={props.watermark} />}
      </section>
      {data.annexure.enabled && annexureLines.length > 0 && (
        <section className={`${styles.sheet} ${styles.annexure}`} data-sheet aria-label={data.annexure.title}>
          <div className={styles.annexureHead}>
            <span>{brand.name || "Your company"}</span>
            <span>Annexure to {props.number}</span>
          </div>
          <h2 className={styles.annexureTitle}>{data.annexure.title || "Annexure"}</h2>
          <MaterialTable lines={annexureLines} />
          <Footer brand={brand} qr={props.qr} />
          {props.watermark && <Watermark text={props.watermark} />}
        </section>
      )}
    </div>
  );
}

function Watermark({ text }: { text: string }) {
  return (
    <div className={styles.watermark} aria-hidden="true" data-watermark>
      {Array.from({ length: 6 }, (_, i) => (
        <span key={i}>{text}</span>
      ))}
    </div>
  );
}

function Letterhead({ brand }: { brand: Brand }) {
  const contacts = [
    brand.phone && { label: "Phone", value: brand.phone },
    brand.email && { label: "Email", value: brand.email },
    brand.website && { label: "Web", value: brand.website },
    brand.gstin && { label: "GSTIN", value: brand.gstin },
  ].filter(Boolean) as { label: string; value: string }[];

  return (
    <header className={styles.letterhead}>
      <div className={styles.identity}>
        {brand.logo && <img className={styles.logo} src={brand.logo} alt="" />}
        <div>
          <p className={styles.company}>{brand.name || "Your company"}</p>
          {brand.tagline && <p className={styles.tagline}>{brand.tagline}</p>}
          {brand.address && <p className={styles.address}>{brand.address}</p>}
        </div>
      </div>
      {contacts.length > 0 && (
        <dl className={styles.contacts}>
          {contacts.map((c) => (
            <div key={c.label}>
              <dt>{c.label}</dt>
              <dd>{c.value}</dd>
            </div>
          ))}
        </dl>
      )}
    </header>
  );
}

function TitleBlock({ kind, number, data }: DocumentProps) {
  const meta = [
    { label: kind === "quote" ? "Ref." : "Invoice no.", value: number },
    { label: "Date", value: formatDate(data.date) },
    kind === "quote" && data.validUntil && { label: "Valid until", value: formatDate(data.validUntil) },
    kind === "invoice" && data.dueDate && { label: "Due", value: formatDate(data.dueDate) },
  ].filter(Boolean) as { label: string; value: string }[];

  return (
    <div className={styles.titleBlock}>
      <h1 className={styles.docTitle}>{docTitle(kind)}</h1>
      <dl className={styles.meta}>
        {meta.map((m) => (
          <div key={m.label}>
            <dt>{m.label}</dt>
            <dd>{m.value}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}

function Body({ kind, data, brand, status, acceptedName, acceptedAt }: DocumentProps) {
  const totals = computeTotals(data);
  const { client, letter } = data;
  const lines = data.lines.filter((l) => l.name.trim() || l.rate);

  return (
    <div className={styles.body}>
      <div className={styles.parties}>
        <div>
          <p className={styles.label}>{kind === "quote" ? "To" : "Bill to"}</p>
          <p className={styles.partyName}>{client.name || "Client name"}</p>
          {client.address && <p className={styles.pre}>{client.address}</p>}
          {client.gstin && <p className={styles.muted}>GSTIN {client.gstin}</p>}
        </div>
        {client.attn && (
          <div className={styles.attn}>
            <p className={styles.label}>Kind attn.</p>
            <p className={styles.partyName}>{client.attn}</p>
            {client.phone && <p className={styles.muted}>{client.phone}</p>}
            {client.email && <p className={styles.muted}>{client.email}</p>}
          </div>
        )}
      </div>

      {letter.enabled && letter.salutation && <p className={styles.salutation}>{letter.salutation}</p>}
      {data.subject && (
        <p className={styles.subject}>
          <span>Sub:</span> {data.subject}
        </p>
      )}
      {letter.enabled && letter.intro && <p className={styles.paragraph}>{letter.intro}</p>}

      {lines.length > 0 &&
        (data.pricing === "itemized" ? <PricedTable lines={lines} /> : <MaterialTable lines={lines} />)}

      {data.pricing !== "none" && (
        <div className={styles.totalsRow}>
          <p className={styles.words}>
            <span className={styles.label}>Amount in words</span>
            {amountInWords(totals.total)}
          </p>
          <dl className={styles.totals}>
            {(totals.taxes.length > 0 || data.pricing === "itemized") && (
              <div>
                <dt>{data.pricing === "lumpsum" ? "Total cost" : "Subtotal"}</dt>
                <dd>{formatMoney(totals.subtotal)}</dd>
              </div>
            )}
            {totals.taxes.map((t) => (
              <div key={t.label}>
                <dt>{t.label}</dt>
                <dd>{formatMoney(t.amount)}</dd>
              </div>
            ))}
            <div className={styles.grand}>
              <dt>Total</dt>
              <dd>₹ {formatMoney(totals.total)}</dd>
            </div>
            {data.taxMode === "note" && data.taxRate > 0 && <p className={styles.taxNote}>GST {data.taxRate}% extra</p>}
          </dl>
        </div>
      )}

      {data.terms.some((t) => t.label || t.value) && (
        <Section title="Terms">
          <dl className={styles.terms}>
            {data.terms
              .filter((t) => t.label || t.value)
              .map((t) => (
                <div key={t.id}>
                  <dt>{t.label}</dt>
                  <dd>{t.value}</dd>
                </div>
              ))}
          </dl>
        </Section>
      )}

      {data.notes && (
        <Section title="Notes">
          <p className={styles.pre}>{data.notes}</p>
        </Section>
      )}

      {data.showBank && brand.bank && (
        <Section title="Bank details">
          <p className={styles.pre}>{brand.bank}</p>
        </Section>
      )}

      {letter.enabled && letter.closing && <p className={styles.paragraph}>{letter.closing}</p>}

      <div className={styles.closing}>
        {status === "accepted" ? <AcceptedStamp name={acceptedName} at={acceptedAt} /> : <span />}
        <div className={styles.signoff}>
          {letter.enabled && letter.signoff && <p>{letter.signoff}</p>}
          <p className={styles.for}>For {brand.name || "Your company"}</p>
          {brand.signature ? (
            <img className={styles.signature} src={brand.signature} alt="" />
          ) : (
            <div className={styles.signSpace} />
          )}
          {brand.signatory && <p className={styles.signatory}>{brand.signatory}</p>}
          {brand.designation && <p className={styles.muted}>{brand.designation}</p>}
        </div>
      </div>
    </div>
  );
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className={styles.section}>
      <h2 className={styles.sectionTitle}>{title}</h2>
      {children}
    </section>
  );
}

function Description({ line }: { line: Line }) {
  return (
    <>
      <span className={styles.itemName}>{line.name}</span>
      {line.spec && <span className={styles.itemSpec}>{line.spec}</span>}
    </>
  );
}

function PricedTable({ lines }: { lines: Line[] }) {
  const showHsn = lines.some((l) => l.hsn);
  const showMake = lines.some((l) => l.make);
  return (
    <table className={styles.table}>
      <thead>
        <tr>
          <th className={styles.num}>#</th>
          <th>Description</th>
          {showMake && <th>Make</th>}
          {showHsn && <th>HSN</th>}
          <th className={styles.right}>Qty</th>
          <th className={styles.right}>Rate</th>
          <th className={styles.right}>Amount</th>
        </tr>
      </thead>
      <tbody>
        {lines.map((l, i) => (
          <tr key={l.id}>
            <td className={styles.num}>{i + 1}</td>
            <td>
              <Description line={l} />
            </td>
            {showMake && <td>{l.make}</td>}
            {showHsn && <td>{l.hsn}</td>}
            <td className={styles.right}>
              {l.qty} {l.unit}
            </td>
            <td className={styles.right}>{formatMoney(l.rate)}</td>
            <td className={styles.right}>{formatMoney(lineAmount(l.qty, l.rate))}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

function MaterialTable({ lines }: { lines: Line[] }) {
  const showMake = lines.some((l) => l.make);
  return (
    <table className={styles.table}>
      <thead>
        <tr>
          <th className={styles.num}>#</th>
          <th>Description</th>
          {showMake && <th>Make</th>}
          <th className={styles.right}>Qty</th>
        </tr>
      </thead>
      <tbody>
        {lines.map((l, i) => (
          <tr key={l.id}>
            <td className={styles.num}>{i + 1}</td>
            <td>
              <Description line={l} />
            </td>
            {showMake && <td>{l.make}</td>}
            <td className={styles.right}>
              {l.qty} {l.unit}
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

function Footer({ brand, qr }: { brand: Brand; qr?: string }) {
  return (
    <footer className={styles.footer}>
      <p className={styles.footerText}>
        {[brand.name, brand.gstin && `GSTIN ${brand.gstin}`, brand.website].filter(Boolean).map((part) => (
          <span key={part as string}>{part}</span>
        ))}
      </p>
      {qr && (
        <div className={styles.qr}>
          <span>Scan to view online</span>
          <img src={qr} alt="QR code linking to the online copy" />
        </div>
      )}
    </footer>
  );
}

function AcceptedStamp({ name, at }: { name?: string | null; at?: string | null }) {
  return (
    <div className={styles.stamp} role="note">
      <strong>Accepted</strong>
      {name && <span>{name}</span>}
      {at && <span>{formatDate(at)}</span>}
    </div>
  );
}
