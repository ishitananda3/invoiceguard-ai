
import express from "express";
import upload from "../middleware/uploadMiddleware.js";
import {
  uploadInvoice,
  verifyCorrectedInvoice,
} from "../controllers/invoiceController.js";

const router = express.Router();

router.post("/upload", upload.single("invoice"), uploadInvoice);

// Re-verify invoice after clerk corrections
router.post("/verify", verifyCorrectedInvoice);

export default router;
