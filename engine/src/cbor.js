// Décodeur CBOR minimal (RFC 8949) pour les blobs C_EncodingUtil.SerializeCBOR d'Auctionator.

export function decodeCBOR(buf) {
  let p = 0;
  const view = new DataView(buf.buffer, buf.byteOffset, buf.byteLength);

  function readLen(ai) {
    if (ai < 24) return ai;
    if (ai === 24) return buf[p++];
    if (ai === 25) { const v = view.getUint16(p); p += 2; return v; }
    if (ai === 26) { const v = view.getUint32(p); p += 4; return v; }
    if (ai === 27) { const v = Number(view.getBigUint64(p)); p += 8; return v; }
    if (ai === 31) return -1; // longueur indéfinie
    throw new Error("CBOR : longueur invalide " + ai);
  }

  function half(h) {
    const e = (h >> 10) & 0x1f, f = h & 0x3ff, s = h & 0x8000 ? -1 : 1;
    if (e === 0) return s * 2 ** -14 * (f / 1024);
    if (e === 31) return f ? NaN : s * Infinity;
    return s * 2 ** (e - 15) * (1 + f / 1024);
  }

  function item() {
    const ib = buf[p++];
    const mt = ib >> 5, ai = ib & 0x1f;
    switch (mt) {
      case 0: return readLen(ai);
      case 1: return -1 - readLen(ai);
      case 2:
      case 3: {
        const len = readLen(ai);
        if (len < 0) {
          const parts = [];
          while (buf[p] !== 0xff) parts.push(item());
          p++;
          return mt === 3 ? parts.join("") : Buffer.concat(parts);
        }
        const slice = buf.subarray(p, p + len);
        p += len;
        // WoW n'a que des chaînes : on renvoie du texte dans les deux cas
        return Buffer.from(slice.buffer, slice.byteOffset, slice.byteLength).toString("utf8");
      }
      case 4: {
        const len = readLen(ai);
        const arr = [];
        if (len < 0) { while (buf[p] !== 0xff) arr.push(item()); p++; }
        else for (let i = 0; i < len; i++) arr.push(item());
        return arr;
      }
      case 5: {
        const len = readLen(ai);
        const obj = {};
        if (len < 0) { while (buf[p] !== 0xff) { const k = item(); obj[k] = item(); } p++; }
        else for (let i = 0; i < len; i++) { const k = item(); obj[k] = item(); }
        return obj;
      }
      case 6: readLen(ai); return item(); // tag ignoré
      case 7:
        if (ai === 20) return false;
        if (ai === 21) return true;
        if (ai === 22 || ai === 23) return null;
        if (ai === 25) { const v = half(view.getUint16(p)); p += 2; return v; }
        if (ai === 26) { const v = view.getFloat32(p); p += 4; return v; }
        if (ai === 27) { const v = view.getFloat64(p); p += 8; return v; }
        throw new Error("CBOR : simple inconnu " + ai);
    }
  }
  return item();
}
