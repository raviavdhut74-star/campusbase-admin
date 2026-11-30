// Trademark branding for PDFs: seal watermark on every page + "All Rights Reserved" last page.
// Used by every upload path. Needs trademark-seal.png next to this file.
const PDFLIB = "https://cdn.jsdelivr.net/npm/pdf-lib@1.17.1/dist/pdf-lib.min.js";
export const SEAL_OPACITY = 0.12;          // 10-15% -> change here for lighter/darker
let libP = null, sealP = null;
const loadLib = () => window.PDFLib ? Promise.resolve(window.PDFLib) : (libP ||= new Promise((res, rej) => {
  const s = document.createElement("script"); s.src = PDFLIB;
  s.onload = () => window.PDFLib ? res(window.PDFLib) : rej(new Error("pdf-lib load nahi jhala"));
  s.onerror = () => { libP = null; rej(new Error("pdf-lib load nahi hota (internet/CDN check kara)")); };
  document.head.append(s);
}));
const loadSeal = () => (sealP ||= fetch(new URL("trademark-seal.png?v=2", import.meta.url)).then(async r => {
  if (!r.ok) { sealP = null; throw new Error("trademark-seal.png server var nahi (upload keli nahi?)"); }
  return new Uint8Array(await r.arrayBuffer());
}));
export const isPdf = f => f.type === "application/pdf" || /\.pdf$/i.test(f.name);
export const isBrandable = f => isPdf(f) || /^image\/(jpeg|png|webp)$/.test(f.type) || /\.(jpe?g|png|webp)$/i.test(f.name);
// images (jpg/png/webp): seal drawn in the centre at SEAL_OPACITY
async function brandImage(file) {
  const type = file.type === "image/png" || /\.png$/i.test(file.name) ? "image/png" : file.type === "image/webp" || /\.webp$/i.test(file.name) ? "image/webp" : "image/jpeg";
  const seal = await createImageBitmap(new Blob([await loadSeal()], { type: "image/png" }));
  const img = await createImageBitmap(file), w = img.width, h = img.height;
  const c = document.createElement("canvas"); c.width = w; c.height = h;
  const g = c.getContext("2d"); g.drawImage(img, 0, 0);
  const s = Math.min(w, h) * 0.55; g.globalAlpha = SEAL_OPACITY; g.drawImage(seal, (w - s) / 2, (h - s) / 2, s, s);
  const blob = await new Promise(r => c.toBlob(r, type, 0.92));
  if (!blob) throw new Error("image export jhali nahi");
  return new File([blob], file.name, { type });
}
export async function brandFile(file) {
  if (!isPdf(file)) return isBrandable(file) ? brandImage(file) : file;
  const { PDFDocument, StandardFonts, rgb } = await loadLib();
  const doc = await PDFDocument.load(new Uint8Array(await file.arrayBuffer()), { ignoreEncryption: true });
  const seal = await doc.embedPng(await loadSeal());
  const bold = await doc.embedFont(StandardFonts.HelveticaBold), reg = await doc.embedFont(StandardFonts.Helvetica);
  for (const p of doc.getPages()) {
    const { x, y, width: w, height: h } = p.getMediaBox(), s = Math.min(w, h) * 0.55;
    p.drawImage(seal, { x: x + (w - s) / 2, y: y + (h - s) / 2, width: s, height: s, opacity: SEAL_OPACITY });
  }
  const W = 595.28, H = 841.89, S = 240, lp = doc.addPage([W, H]);
  lp.drawImage(seal, { x: (W - S) / 2, y: H - 130 - S, width: S, height: S });
  const line = (t, f, sz, yy, c) => lp.drawText(t, { x: (W - f.widthOfTextAtSize(t, sz)) / 2, y: yy, size: sz, font: f, color: c });
  const blue = rgb(.09, .33, .62), dark = rgb(.06, .1, .25), yr = new Date().getFullYear(), b = H - 130 - S;
  line("CAMPUS BASE", bold, 28, b - 50, blue);
  line("Original Study Material & Resources", reg, 13, b - 78, dark);
  line("\u00A9 " + yr + " CampusBase\u2122. All Rights Reserved.", bold, 13, b - 112, dark);
  line("Unauthorized copying or redistribution is strictly prohibited.", reg, 10, b - 134, dark);
  return new File([await doc.save()], file.name, { type: "application/pdf" });
}
