
import fs from "node:fs/promises";
import { getDocument } from "pdfjs-dist/legacy/build/pdf.mjs";
import { createCanvas } from "@napi-rs/canvas";
import { recognizeImages } from "./ocrService.js";

const MIN_TEXT_LENGTH = 40;
const MAX_PAGES = 20;

export async function extractPdfText(filePath) {
  const buffer = await fs.readFile(filePath);

  const loadingTask = getDocument({
    data: new Uint8Array(buffer),
    useSystemFonts: true,
    isEvalSupported: false,
  });

  const pdf = await loadingTask.promise;

  try {
    const pageCount = pdf.numPages;

    if (pageCount > MAX_PAGES) {
      throw new Error(
        `This invoice has ${pageCount} pages. The current limit is ${MAX_PAGES} pages.`
      );
    }

    const pageTexts = [];
    const pageImages = [];

    // Extract selectable text from every page.
    for (let pageNumber = 1; pageNumber <= pageCount; pageNumber++) {
      const page = await pdf.getPage(pageNumber);
      const content = await page.getTextContent();

      const pageText = content.items
        .map((item) => ("str" in item ? item.str : ""))
        .join(" ")
        .trim();

      pageTexts.push(pageText);
    }

    const directText = pageTexts.join("\n\n").trim();

    // Use direct PDF text if enough text was found.
    if (directText.length >= MIN_TEXT_LENGTH) {
      return {
        text: directText,
        extractionMethod: "pdf_text",
        pageCount,
        confidence: null,
      };
    }

    // Otherwise render pages and run OCR.
    for (let pageNumber = 1; pageNumber <= pageCount; pageNumber++) {
      const page = await pdf.getPage(pageNumber);
      const viewport = page.getViewport({ scale: 2 });

      const canvas = createCanvas(
        Math.ceil(viewport.width),
        Math.ceil(viewport.height)
      );

      const context = canvas.getContext("2d");

      await page.render({
        canvasContext: context,
        viewport,
      }).promise;

      pageImages.push(canvas.toBuffer("image/png"));
    }

    const ocrResults = await recognizeImages(pageImages);

    const extractedText = ocrResults
      .map((result) => result.text)
      .filter(Boolean)
      .join("\n\n");

    const confidence =
      ocrResults.length > 0
        ? ocrResults.reduce(
            (total, result) => total + result.confidence,
            0
          ) / ocrResults.length
        : 0;

    return {
      text: extractedText,
      extractionMethod: "pdf_ocr",
      pageCount,
      confidence: Math.round(confidence),
    };
  } finally {
    await pdf.destroy();
  }
}
