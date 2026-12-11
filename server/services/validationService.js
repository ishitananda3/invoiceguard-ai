import { z } from "zod";

const nullableString = z.string().nullable();
const nullableNumber = z.number().finite().nullable();

export const invoiceSchema = z
  .object({
    vendorName: nullableString,
    invoiceNumber: nullableString,
    invoiceDate: nullableString,
    dueDate: nullableString,
    currency: nullableString,

    lineItems: z.array(
      z
        .object({
          description: z.string(),
          quantity: nullableNumber,
          unit: nullableString,
          unitPrice: nullableNumber,
          amount: nullableNumber,
        })
        .strict(),
    ),

    subtotal: nullableNumber,
    tax: nullableNumber,
    total: nullableNumber,

    uncertainties: z.array(z.string()),
  })
  .strict();

export const validateInvoiceData = (data) => {
  return invoiceSchema.parse(data);
};
