
import express from "express";
import cors from "cors";
import dotenv from "dotenv";

import invoiceRoutes from "./routes/invoiceRoutes.js";

dotenv.config();

const app = express();

app.use(cors({
  origin: "http://localhost:5173",
}));

app.use(express.json());

// Health check
app.get("/api/health", (req, res) => {
  res.status(200).json({
    success: true,
    message: "InvoiceGuard API is running",
  });
});

// Invoice routes
app.use("/api/invoices", invoiceRoutes);

// Global error handler
app.use((error, req, res, next) => {
  console.error(error);

  if (error instanceof Error && error.name === "MulterError") {
    return res.status(400).json({
      success: false,
      message:
        error.code === "LIMIT_FILE_SIZE"
          ? "File size must not exceed 10 MB."
          : "File upload failed.",
    });
  }

  res.status(400).json({
    success: false,
    message: error.message || "Something went wrong.",
  });
});

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`InvoiceGuard server running on port ${PORT}`);
});
