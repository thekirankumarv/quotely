import { DISPOSABLE_MESSAGE } from "./access";

const MESSAGES: [pattern: RegExp, message: string][] = [
  [/disposable_email|Database error (saving|creating) new user/, DISPOSABLE_MESSAGE],
  [/row-level security|not allowed/i, "You don’t have access to do that."],
];

export function friendlyError(error: unknown, fallback = "Something went wrong. Try again.") {
  const message = error instanceof Error ? error.message : typeof error === "string" ? error : "";
  return MESSAGES.find(([pattern]) => pattern.test(message))?.[1] ?? (message || fallback);
}
