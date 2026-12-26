// Writes a macOS dynamic wallpaper: one .heic holding several pictures plus a
// schedule saying which to show from what time. Browsers can't save HEIC, so this
// encodes each picture as a single HEVC frame (WebCodecs) and builds the file by hand.
// The box layout follows ISO/IEC 23008-12 (HEIF).

export interface ScheduledPicture {
  /** Which picture to show… */
  picture: number;
  /** …from this time of day, as a fraction: 0 is midnight, 0.5 is noon. */
  from: number;
}

interface HevcImage {
  /** The hvcC decoder configuration record. */
  config: Uint8Array;
  data: Uint8Array;
}

// ---------- bytes ----------

const text = (s: string) => new TextEncoder().encode(s);
const u8 = (...v: number[]) => Uint8Array.from(v);
const u16 = (v: number) => u8((v >> 8) & 255, v & 255);
const u32 = (v: number) => u8((v >>> 24) & 255, (v >>> 16) & 255, (v >>> 8) & 255, v & 255);

function join(...parts: Uint8Array[]) {
  const out = new Uint8Array(parts.reduce((n, p) => n + p.length, 0));
  let at = 0;
  for (const p of parts) {
    out.set(p, at);
    at += p.length;
  }
  return out;
}
const box = (type: string, ...body: Uint8Array[]) => {
  const content = join(...body);
  return join(u32(content.length + 8), text(type), content);
};
const fullBox = (type: string, version: number, flags: number, ...body: Uint8Array[]) =>
  box(type, u32((version << 24) | flags), ...body);

// ---------- schedule ----------

/** The binary property list macOS expects: { ap: { d, l }, ti: [{ i, t }, …] }. */
function schedulePlist(light: number, dark: number, schedule: ScheduledPicture[]) {
  type Node = number | string | { real: number } | Node[] | { dict: [string, Node][] };
  const objects: Uint8Array[] = [];
  const add = (n: Node): number => {
    const at = objects.push(new Uint8Array()) - 1;
    // Every count here is under 15 and there are under 256 objects, so one byte is enough for each.
    if (typeof n === "number") objects[at] = u8(0x10, n);
    else if (typeof n === "string") objects[at] = join(u8(0x50 | n.length), text(n));
    else if (Array.isArray(n)) objects[at] = u8(0xa0 | n.length, ...n.map(add));
    else if ("real" in n) {
      const real = new Uint8Array(9);
      real[0] = 0x23;
      new DataView(real.buffer).setFloat64(1, n.real);
      objects[at] = real;
    } else {
      const keys = n.dict.map(([k]) => add(k));
      objects[at] = u8(0xd0 | n.dict.length, ...keys, ...n.dict.map(([, v]) => add(v)));
    }
    return at;
  };
  add({
    dict: [
      ["ap", { dict: [["d", dark], ["l", light]] }],
      ["ti", schedule.map((s, i): Node => ({ dict: [["i", i], ["t", { real: s.from }]] }))],
    ],
  });
  const offsets: number[] = [];
  let at = 8;
  for (const o of objects) {
    offsets.push(at);
    at += o.length;
  }
  return join(
    text("bplist00"),
    ...objects,
    ...offsets.map(u16),
    u8(0, 0, 0, 0, 0, 0, 2, 1), // 2-byte offsets, 1-byte references
    u32(0), u32(objects.length),
    u32(0), u32(0),
    u32(0), u32(at),
  );
}

const xmp = (plist: Uint8Array) =>
  text(
    `<?xpacket begin="\uFEFF" id="W5M0MpCehiHzreSzNTczkc9d"?>` +
      `<x:xmpmeta xmlns:x="adobe:ns:meta/"><rdf:RDF xmlns:rdf="http://www.w3.org/1999/02/22-rdf-syntax-ns#">` +
      `<rdf:Description rdf:about="" xmlns:apple_desktop="http://ns.apple.com/namespace/1.0/" ` +
      `apple_desktop:h24="${btoa(String.fromCharCode(...plist))}"/></rdf:RDF></x:xmpmeta><?xpacket end="w"?>`,
  );

// ---------- file ----------

/**
 * Builds the file. Each time slot is its own item, as macOS expects, but slots
 * showing the same picture point at the same bytes.
 */
export function buildDynamicHeic(
  images: HevcImage[],
  { width, height, light, dark, schedule }: {
    width: number;
    height: number;
    /** Pictures for the "Light" and "Dark" still options in System Settings. */
    light: number;
    dark: number;
    schedule: ScheduledPicture[];
  },
): Uint8Array {
  const slotOf = (picture: number) => schedule.findIndex((s) => s.picture === picture);
  const meta = xmp(schedulePlist(slotOf(light), slotOf(dark), schedule));
  const metaId = schedule.length + 1;

  const ftyp = box("ftyp", text("heic"), u32(0), text("mif1"), text("heic"));

  // Properties, numbered from 1: size, color, bit depth, then one decoder config per picture.
  const ipco = box(
    "ipco",
    fullBox("ispe", 0, 0, u32(width), u32(height)),
    box("colr", text("nclx"), u16(1), u16(13), u16(1), u8(0)), // sRGB, BT.709 matrix, video range
    fullBox("pixi", 0, 0, u8(3, 8, 8, 8)),
    ...images.map((img) => box("hvcC", img.config)),
  );
  const ipma = fullBox(
    "ipma", 0, 0,
    u32(schedule.length),
    ...schedule.map((s, i) => join(u16(i + 1), u8(4, 1, 2, 3, 0x80 | (4 + s.picture)))),
  );
  const infe = (id: number, type: string, ...rest: Uint8Array[]) =>
    fullBox("infe", 2, 0, u16(id), u16(0), text(type), u8(0), ...rest);
  const iinf = fullBox(
    "iinf", 0, 0,
    u16(metaId),
    ...schedule.map((_, i) => infe(i + 1, "hvc1")),
    infe(metaId, "mime", text("application/rdf+xml\0")),
  );
  const iref = fullBox("iref", 0, 0, box("cdsc", u16(metaId), u16(1), u16(1)));

  const metaBox = (dataStart: number) => {
    const starts: number[] = [];
    let at = dataStart;
    for (const img of images) {
      starts.push(at);
      at += img.data.length;
    }
    const entry = (id: number, offset: number, length: number) => join(u16(id), u16(0), u16(1), u32(offset), u32(length));
    const iloc = fullBox(
      "iloc", 0, 0,
      u8(0x44, 0),
      u16(metaId),
      ...schedule.map((s, i) => entry(i + 1, starts[s.picture], images[s.picture].data.length)),
      entry(metaId, at, meta.length),
    );
    return fullBox(
      "meta", 0, 0,
      fullBox("hdlr", 0, 0, u32(0), text("pict"), new Uint8Array(13)),
      fullBox("pitm", 0, 0, u16(1)),
      iloc,
      iinf,
      iref,
      box("iprp", ipco, ipma),
    );
  };
  // The offsets are fixed-width, so the size doesn't depend on their values.
  const dataStart = ftyp.length + metaBox(0).length + 8;
  return join(ftyp, metaBox(dataStart), box("mdat", ...images.map((i) => i.data), meta));
}

// ---------- encoding ----------

// HEVC Main profile, level 6.2: covers every size the collage allows.
const CODEC = "hvc1.1.6.L186.B0";

const encoderConfig = (width: number, height: number): VideoEncoderConfig => ({
  codec: CODEC,
  width,
  height,
  bitrate: Math.round(width * height * 8),
  framerate: 1,
  latencyMode: "quality",
});

/** Whether this browser can make the file. Chrome and Safari on a Mac can. */
export async function canEncodeHevc(width: number, height: number) {
  if (typeof VideoEncoder === "undefined") return false;
  try {
    return (await VideoEncoder.isConfigSupported(encoderConfig(width, height))).supported === true;
  } catch {
    return false;
  }
}

/** Encodes a canvas as one HEVC key frame. Width and height must be even. */
export async function encodeHevc(canvas: HTMLCanvasElement): Promise<HevcImage> {
  let config: Uint8Array | null = null;
  let data: Uint8Array | null = null;
  let failure: unknown = null;
  const encoder = new VideoEncoder({
    output: (chunk, info) => {
      if (data) return;
      data = new Uint8Array(chunk.byteLength);
      chunk.copyTo(data);
      const d = info?.decoderConfig?.description;
      if (d) config = ArrayBuffer.isView(d) ? new Uint8Array(d.buffer, d.byteOffset, d.byteLength).slice() : new Uint8Array(d as ArrayBuffer).slice();
    },
    error: (e) => (failure = e),
  });
  try {
    encoder.configure(encoderConfig(canvas.width, canvas.height));
    const frame = new VideoFrame(canvas, { timestamp: 0, alpha: "discard" });
    encoder.encode(frame, { keyFrame: true });
    frame.close();
    await encoder.flush();
  } finally {
    if (encoder.state !== "closed") encoder.close();
  }
  if (failure || !config || !data) throw failure ?? new Error("The browser didn't return an image.");
  return { config, data };
}
