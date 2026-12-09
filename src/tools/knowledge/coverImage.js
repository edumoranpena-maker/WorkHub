/**
 * coverImage.js — turns an uploaded picture into a book cover.
 * The image is center-cropped ("cover" fit) to the book's 5:7 proportion and
 * downscaled, so whatever the original size/aspect, it fills the cover exactly
 * and stays light in memory. Returns a data URL stored in `cover.image`.
 * (When Supabase Storage is connected, upload the Blob instead and keep the
 * public URL in the same `cover.image` field.)
 */
export const COVER_W = 600;
export const COVER_H = 840;
const MAX_BYTES = 12 * 1024 * 1024;
const ALLOWED = ["image/png", "image/jpeg", "image/webp", "image/gif"];

export async function fileToCoverImage(file) {
  if (!ALLOWED.includes(file.type)) throw new Error("Usa una imagen PNG, JPG, WEBP o GIF.");
  if (file.size > MAX_BYTES) throw new Error("La imagen supera los 12 MB.");
  const url = URL.createObjectURL(file);
  try {
    const img = await new Promise((resolve, reject) => {
      const i = new window.Image();
      i.onload = () => resolve(i);
      i.onerror = () => reject(new Error("No se pudo leer la imagen."));
      i.src = url;
    });
    if (!img.width || !img.height) throw new Error("No se pudo leer la imagen.");
    const canvas = document.createElement("canvas");
    canvas.width = COVER_W;
    canvas.height = COVER_H;
    const ctx = canvas.getContext("2d");
    ctx.fillStyle = "#ffffff"; // transparent PNGs get a white base
    ctx.fillRect(0, 0, COVER_W, COVER_H);
    const scale = Math.max(COVER_W / img.width, COVER_H / img.height);
    const dw = img.width * scale, dh = img.height * scale;
    ctx.drawImage(img, (COVER_W - dw) / 2, (COVER_H - dh) / 2, dw, dh);
    return canvas.toDataURL("image/jpeg", 0.88);
  } finally {
    URL.revokeObjectURL(url);
  }
}
