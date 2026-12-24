export const USERNAME_MIN_LENGTH = 3;
export const USERNAME_MAX_LENGTH = 30;
export const USERNAME_PATTERN = /^[a-zA-Z0-9_.]+$/;

const PLACEHOLDER_EMAIL_DOMAIN = "users.diemtua.invalid";

export function placeholderEmail(username: string) {
  return `${username.toLowerCase()}@${PLACEHOLDER_EMAIL_DOMAIN}`;
}

export function isPlaceholderEmail(email: string) {
  return email.toLowerCase().endsWith(`@${PLACEHOLDER_EMAIL_DOMAIN}`);
}

export function publicEmail(email: string) {
  return isPlaceholderEmail(email) ? "" : email;
}
