import { createHmac, timingSafeEqual } from "node:crypto";

/** HMAC-SHA256 hexadécimal du corps brut de la requête. */
export const sign = (secret: string, body: string) => createHmac("sha256", secret).update(body).digest("hex");

/** Compare en temps constant ; accepte la valeur brute ou préfixée par `sha256=`. */
export function verifySignature(secret: string, body: string, header: string | null | undefined): boolean {
  if (!secret || !header) return false;
  const given = Buffer.from(header.trim().replace(/^sha256=/i, "").toLowerCase(), "utf8");
  const expected = Buffer.from(sign(secret, body), "utf8");
  return given.length === expected.length && timingSafeEqual(given, expected);
}
