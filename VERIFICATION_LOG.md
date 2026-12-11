# InvoiceGuard AI – Verification Log

## Testing approach

I tested InvoiceGuard AI using different invoice formats and deliberately introduced data inconsistencies to check whether the application identifies issues correctly.

The application uses:
- OCR and PDF text extraction to read invoice documents.
- Google Gemini to extract structured invoice information.
- Zod to validate the extracted data structure.
- Deterministic verification rules to check required fields, dates, line-item calculations and invoice totals.

The verification status indicates whether the invoice is ready for human review or needs attention. It does not represent approval or payment.

## Test cases

### Test 1 – Correct invoice

**Scenario:** A digital invoice containing vendor details, invoice number, invoice date, line items, subtotal, tax and total.

**Expected result:** All applicable verification checks should pass.

**Observed result:** The application successfully processed a correct invoice, and the verification checks passed.

**How I checked it:** Compared the extracted values and calculated totals against the invoice.

**Status:** Tested.

### Test 2 – Incorrect invoice total

**Scenario:** An invoice where the stated total does not match the subtotal plus tax.

**Expected result:** The application should flag the total mismatch.

**Observed result:** The verification logic identified the incorrect total.

**How I checked it:** Compared the stated total against the sum of subtotal and tax.

**Status:** Tested.

### Test 3 – Missing invoice number

**Scenario:** An invoice with no invoice number.

**Expected result:** The application should flag the missing mandatory field and require human attention.

**Observed result:** The missing invoice number was detected.

**How I checked it:** Checked the extracted invoice data and required-field validation result.

**Status:** Tested.

### Test 4 – Missing due date

**Scenario:** An invoice without a due date.

**Expected result:** The application should handle the missing due date without inventing a value.

**Observed result:** The application handled the missing due date without treating it as an automatic verification failure.

**How I checked it:** Inspected the extracted data and verification summary.

**Status:** Tested.

### Test 5 – Incorrect line-item calculation

**Scenario:** An invoice where the line-item amount does not match quantity multiplied by unit price.

**Expected result:** The application should flag the calculation inconsistency.

**Observed result:** The line-item calculation check identified the mismatch.

**How I checked it:** Manually calculated quantity × unit price and compared it with the extracted amount.

**Status:** Tested.


## Limitations observed

- OCR may misread characters, dates and monetary values in poor-quality scans.
- AI extraction can produce uncertain or incorrect values.
- The subtotal-plus-tax verification rule assumes there are no additional charges, discounts or withholding adjustments.
- Duplicate detection and historical invoice comparison are not yet fully implemented.
- Human review is necessary before any invoice approval decision.

## Future testing

Further testing should include:
- Low-resolution and rotated scanned invoices.
- Handwritten or unclear invoice details.
- Different currencies and tax structures.
- Duplicate invoices with different filenames.
- Invoices containing discounts, shipping charges and additional fees.
- Multiple-page invoices.

