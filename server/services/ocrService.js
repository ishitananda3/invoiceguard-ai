import { createWorker } from "tesseract.js";
import sharp from "sharp";

async function prepareImage(imageBuffer) {
  return sharp(imageBuffer)
    .rotate()
    .grayscale()
    .normalize()
    .sharpen()
    .png()
    .toBuffer();
}

export async function recognizeImages(imageBuffers) {
  const worker = await createWorker("eng");

  try {
    const results = [];

    for (const imageBuffer of imageBuffers) {
      const preparedImage = await prepareImage(imageBuffer);

      const { data } = await worker.recognize(preparedImage);

      results.push({
        text: data.text.trim(),
        confidence: data.confidence,
      });
    }

    return results;
  } finally {
    await worker.terminate();
  }
}

export async function recognizeImage(imageBuffer) {
  const results = await recognizeImages([imageBuffer]);
  return results[0];
}
