/** UC-01 : 12 caractères minimum, majuscule, chiffre, caractère spécial. */
export function passwordError(password: string): string | null {
  const ok = password.length >= 12 && /[A-Z]/.test(password) && /\d/.test(password) && /[^A-Za-z0-9]/.test(password);
  return ok ? null : "12 caractères minimum, avec une majuscule, un chiffre et un caractère spécial.";
}
