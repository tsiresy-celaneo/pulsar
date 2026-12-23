/** Stockage local des fichiers déposés ; nom aléatoire, type vérifié sur le contenu. */
import { randomUUID } from "node:crypto";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { DomainError } from "@/domain/errors";

export const MAX_FILE = 15 * 1024 * 1024;
const directory = () => path.resolve(/* turbopackIgnore: true */ process.env.STORAGE_DIR ?? "storage");

const TYPES = [
  { ext: "pdf", mime: "application/pdf", magic: [0x25, 0x50, 0x44, 0x46] },
  { ext: "png", mime: "image/png", magic: [0x89, 0x50, 0x4e, 0x47] },
  { ext: "jpg", mime: "image/jpeg", magic: [0xff, 0xd8, 0xff] },
];
const typeOf = (bytes: Uint8Array) => TYPES.find((t) => t.magic.every((b, i) => bytes[i] === b));
export const mimeOf = (storedName: string) => (storedName.endsWith(".zip") ? "application/zip" : TYPES.find((t) => storedName.endsWith(`.${t.ext}`))?.mime ?? "application/octet-stream");

export async function storeFile(bytes: Uint8Array): Promise<string> {
  if (bytes.length === 0) throw new DomainError("Choisissez un fichier.");
  if (bytes.length > MAX_FILE) throw new DomainError("Fichier trop volumineux (15 Mo maximum).");
  const type = typeOf(bytes);
  if (!type) throw new DomainError("Formats acceptés : PDF, PNG, JPG.");
  const name = `${randomUUID()}.${type.ext}`;
  await mkdir(directory(), { recursive: true });
  await writeFile(path.join(directory(), name), bytes);
  return name;
}

/** Archive générée par Pulsar (jamais déposée par un utilisateur) : pas de contrôle de contenu. */
export async function storeArchive(bytes: Uint8Array): Promise<string> {
  const name = `${randomUUID()}.zip`;
  await mkdir(directory(), { recursive: true });
  await writeFile(path.join(directory(), name), bytes);
  return name;
}

/** `storedName` vient de la base, jamais de l'utilisateur. */
export const readStored = (storedName: string) => readFile(path.join(directory(), path.basename(storedName)));
