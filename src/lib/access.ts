export type AccountStatus = "pending" | "trial" | "approved" | "blocked";
export type AccountRole = "user" | "admin";
export type SignupMode = "open" | "invite";

export type Profile = {
  user_id: string;
  email: string;
  full_name: string;
  status: AccountStatus;
  role: AccountRole;
  created_at: string;
};

export function permissions(status: AccountStatus) {
  return {
    useApp: status === "trial" || status === "approved",
    export: status === "approved",
    share: status === "approved",
  };
}

export const DISPOSABLE_DOMAINS = [
  "10minutemail.com",
  "10minutemail.net",
  "20minutemail.com",
  "33mail.com",
  "anonaddy.me",
  "burnermail.io",
  "byom.de",
  "dispostable.com",
  "discard.email",
  "dropmail.me",
  "emailondeck.com",
  "emailfake.com",
  "fakeinbox.com",
  "fakemail.net",
  "getairmail.com",
  "getnada.com",
  "guerrillamail.biz",
  "guerrillamail.com",
  "guerrillamail.de",
  "guerrillamail.net",
  "guerrillamail.org",
  "guerrillamailblock.com",
  "harakirimail.com",
  "inboxbear.com",
  "inboxkitten.com",
  "jetable.org",
  "mail.tm",
  "mail-temp.com",
  "mailcatch.com",
  "maildrop.cc",
  "mailinator.com",
  "mailinator.net",
  "mailnesia.com",
  "mailpoof.com",
  "mintemail.com",
  "moakt.com",
  "mohmal.com",
  "mytemp.email",
  "nada.email",
  "sharklasers.com",
  "spam4.me",
  "spambox.us",
  "spamgourmet.com",
  "temp-mail.io",
  "temp-mail.org",
  "tempail.com",
  "tempinbox.com",
  "tempmail.com",
  "tempmail.dev",
  "tempmail.net",
  "tempmail.plus",
  "tempmailo.com",
  "tempr.email",
  "throwawaymail.com",
  "tmail.ws",
  "tmpmail.net",
  "tmpmail.org",
  "trashmail.com",
  "trashmail.de",
  "trashmail.net",
  "yopmail.com",
  "yopmail.fr",
  "yopmail.net",
  "emailnator.com",
  "1secmail.com",
  "1secmail.net",
  "1secmail.org",
  "fexpost.com",
  "fextemp.com",
  "linshiyouxiang.net",
  "minuteinbox.com",
  "mailbox.in.ua",
  "smailpro.com",
  "tempmailaddress.com",
  "temporarymail.com",
  "crazymailing.com",
  "emailtemporanea.net",
  "correotemporal.org",
];

export function emailDomain(email: string) {
  return email.trim().toLowerCase().split("@").pop() ?? "";
}

export function isDisposableEmail(email: string, domains: readonly string[] = DISPOSABLE_DOMAINS) {
  const domain = emailDomain(email);
  if (!domain) return false;
  return domains.some((d) => domain === d || domain.endsWith(`.${d}`));
}

export const DISPOSABLE_MESSAGE = "Temporary email addresses can’t be used. Sign up with your work or personal email.";
