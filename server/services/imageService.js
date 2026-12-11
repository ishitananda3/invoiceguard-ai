import fs from "node:fs/promises";
import { recognizeImage } from "./ocrService.js";

export async function extractImageText(filePath) {
  const imageBuffer = await fs.readFile(filePath);

  const result = await recognizeImage(imageBuffer);

  return {
    text: result.text,
    extractionMethod: "image_ocr",
    pageCount: 1,
    confidence: Math.round(result.confidence),
  };
}