// Username rules shared by the website's sign-up and sign-in forms.
// The phone app has the same file at expo/lib/username.ts: change both together.
// The backend enforces these rules too, along with the list of names that aren't allowed.

export const USERNAME_MIN = 3;
export const USERNAME_MAX = 20;
const USERNAME_PATTERN = /^[A-Za-z0-9_]+$/;

// Accounts need an address internally. It is derived from the username, never shown and never mailed.
const ACCOUNT_DOMAIN = "players.wordflood.app";

export type UsernameProblem = "format" | "blocked" | "taken";

export const USERNAME_MESSAGES: Record<UsernameProblem, string> = {
  format: "Use 3 to 20 letters, numbers or underscores.",
  blocked: "That username isn't allowed. Try another.",
  taken: "That username is taken.",
};

export function usernameFormatError(username: string): string | null {
  const name = username.trim();
  if (name.length < USERNAME_MIN || name.length > USERNAME_MAX || !USERNAME_PATTERN.test(name)) {
    return USERNAME_MESSAGES.format;
  }
  return null;
}

export function usernameToEmail(username: string): string {
  return `${username.trim().toLowerCase()}@${ACCOUNT_DOMAIN}`;
}

// Accounts made before usernames replaced email still sign in by typing their email.
export function signInIdentifierToEmail(identifier: string): string {
  const value = identifier.trim();
  return value.includes("@") ? value : usernameToEmail(value);
}
