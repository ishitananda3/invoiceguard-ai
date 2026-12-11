import { extractPdfText } from "../services/pdfService.js";
import { extractImageText } from "../services/imageService.js";
import { extractInvoiceData } from "../services/aiService.js";
import { verifyInvoice } from "../services/invoiceVerificationService.js";
import { validateInvoiceData } from "../services/validationService.js";

export const uploadInvoice = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: "Please select an invoice file.",
      });
    }

    let extraction;

    if (req.file.mimetype === "application/pdf") {
      extraction = await extractPdfText(req.file.path);
    } else if (
      req.file.mimetype === "image/jpeg" ||
      req.file.mimetype === "image/png"
    ) {
      extraction = await extractImageText(req.file.path);
    } else {
      return res.status(400).json({
        success: false,
        message: "Unsupported file type.",
      });
    }
    if (!extraction.text || extraction.text.trim().length === 0) {
      return res.status(422).json({
        success: false,
        message:
          "We couldn't read text from this invoice. It needs manual review.",
      });
    }

    const invoiceDetails = {
      originalName: req.file.originalname,
      storedName: req.file.filename,
      fileSize: req.file.size,
      mimeType: req.file.mimetype,
      uploadedAt: new Date(),
    };
    const invoiceData = await extractInvoiceData(extraction.text);

    const verification = verifyInvoice(invoiceData);

    return res.status(201).json({
      success: true,
      message: "Invoice uploaded and text extracted successfully.",
      data: {
        ...invoiceDetails,

        extractedText: extraction.text,
        extractionMethod: extraction.extractionMethod,
        pageCount: extraction.pageCount,
        ocrConfidence: extraction.confidence,

        invoiceData,
        verification,
      },
    });
  } catch (error) {
    console.error("Invoice processing error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to process the invoice. Please try again.",
      error: process.env.NODE_ENV === "development" ? error.message : undefined,
    });
  }
};


export const verifyCorrectedInvoice = async (req, res) => {
  try {
    // Validate the corrected data using our existing Zod schema
    const correctedData = validateInvoiceData(req.body);

    // Run all invoice verification checks again
    const verification = verifyInvoice(correctedData);

    return res.status(200).json({
      success: true,
      message: "Corrected invoice verified successfully.",
      data: {
        invoiceData: correctedData,
        verification,
      },
    });
  } catch (error) {
    // Invalid request data
    if (error.name === "ZodError") {
      return res.status(400).json({
        success: false,
        message: "Invalid invoice data.",
        errors: error.issues,
      });
    }

    console.error("Invoice verification error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to verify corrected invoice.",
    });
  }
};

