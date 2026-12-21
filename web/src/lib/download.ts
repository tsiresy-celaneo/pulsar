import { mimeOf, readStored } from "@/lib/storage";

/** Toujours en pièce jointe : un fichier déposé n'est jamais interprété par le navigateur. */
export async function fileResponse(storedName: string, fileName: string) {
  const bytes = await readStored(storedName).catch(() => null);
  if (!bytes) return new Response(null, { status: 404 });
  return new Response(new Uint8Array(bytes), {
    headers: {
      "content-type": mimeOf(storedName),
      "content-disposition": `attachment; filename*=UTF-8''${encodeURIComponent(fileName)}`,
      "x-content-type-options": "nosniff",
      "cache-control": "private, no-store",
    },
  });
}
