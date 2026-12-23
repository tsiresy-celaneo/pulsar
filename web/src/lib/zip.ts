/** Archive ZIP sans compression (méthode « stored »), noms en UTF-8 : suffisant pour des CSV et des pièces déjà compressées. */
const TABLE = Array.from({ length: 256 }, (_, n) => { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; return c >>> 0; });
export const crc32 = (data: Uint8Array) => { let c = 0xffffffff; for (const b of data) c = TABLE[(c ^ b) & 0xff] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0; };

export type ZipFile = { name: string; data: Uint8Array };

export function zip(files: ZipFile[], when = new Date()): Uint8Array {
  const dosTime = (when.getUTCHours() << 11) | (when.getUTCMinutes() << 5) | (when.getUTCSeconds() >> 1);
  const dosDate = ((Math.max(when.getUTCFullYear(), 1980) - 1980) << 9) | ((when.getUTCMonth() + 1) << 5) | when.getUTCDate();
  const encoder = new TextEncoder();
  const chunks: Uint8Array[] = [];
  const central: Uint8Array[] = [];
  let offset = 0;
  const push = (bytes: Uint8Array) => { chunks.push(bytes); offset += bytes.length; };
  const header = (size: number, sig: number) => { const b = new DataView(new ArrayBuffer(size)); b.setUint32(0, sig, true); return b; };
  for (const file of files) {
    const name = encoder.encode(file.name);
    const crc = crc32(file.data);
    const local = header(30, 0x04034b50);
    local.setUint16(4, 20, true); local.setUint16(6, 0x0800, true); local.setUint16(10, dosTime, true); local.setUint16(12, dosDate, true);
    local.setUint32(14, crc, true); local.setUint32(18, file.data.length, true); local.setUint32(22, file.data.length, true); local.setUint16(26, name.length, true);
    const entry = header(46, 0x02014b50);
    entry.setUint16(4, 20, true); entry.setUint16(6, 20, true); entry.setUint16(8, 0x0800, true); entry.setUint16(12, dosTime, true); entry.setUint16(14, dosDate, true);
    entry.setUint32(16, crc, true); entry.setUint32(20, file.data.length, true); entry.setUint32(24, file.data.length, true); entry.setUint16(28, name.length, true); entry.setUint32(42, offset, true);
    central.push(new Uint8Array(entry.buffer), name);
    push(new Uint8Array(local.buffer)); push(name); push(file.data);
  }
  const start = offset;
  for (const c of central) push(c);
  const end = header(22, 0x06054b50);
  end.setUint16(8, files.length, true); end.setUint16(10, files.length, true); end.setUint32(12, offset - start, true); end.setUint32(16, start, true);
  push(new Uint8Array(end.buffer));
  const out = new Uint8Array(offset);
  let at = 0;
  for (const c of chunks) { out.set(c, at); at += c.length; }
  return out;
}
