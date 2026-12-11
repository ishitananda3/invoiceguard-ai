
import axios from "axios";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "http://localhost:5000/api",
  timeout: 120000,
});

export const uploadInvoice = async (file, onUploadProgress) => {
  const formData = new FormData();

  formData.append("invoice", file);

  const response = await api.post("/invoices/upload", formData, {
    onUploadProgress: (event) => {
      if (event.total && onUploadProgress) {
        const progress = Math.round(
          (event.loaded * 100) / event.total
        );

        onUploadProgress(progress);
      }
    },
  });

  return response.data;
};

export const verifyCorrectedInvoice = async (invoiceData) => {
  const response = await api.post("/invoices/verify", invoiceData);
  return response.data;
};

export default api;
