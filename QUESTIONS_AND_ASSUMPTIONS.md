# Questions & Assumptions – InvoiceGuard AI

## 1. Questions I would ask the city council

Before building a production-ready invoice verification system, I would clarify the following requirements with the council.

### Invoice formats and processing
- Which file formats should the system support: PDF, JPG, PNG, or other formats?
- What is the maximum invoice file size and page count?
- Do invoices usually contain machine-readable text, scanned images, or both?
- Should the system support multiple invoices in one upload?

### Invoice fields and validation
- Which invoice fields are mandatory for processing?
- Which date formats and currencies are commonly used?
- Which tax rules should be applied?
- Are discounts, shipping charges, withholding amounts and other adjustments common?
- What tolerance is acceptable for rounding differences?

### Duplicate detection
- Does the council maintain a database of previously submitted or paid invoices?
- Which fields should be used to identify duplicates: invoice number, vendor, date, amount, or a combination?
- Should a duplicate match block processing or simply display a warning?

### Security and data privacy
- Is the use of third-party AI services permitted for invoice processing?
- Are there restrictions on sending financial documents to external AI providers?
- How long should uploaded documents and extracted information be retained?
- Which staff members should be allowed to upload, review, edit or approve invoices?
- Are audit logs required to track manual corrections and review decisions?

### Integration and workflow
- Does the council already use an accounting or payment management system?
- Should verified invoice data be exported or integrated with an existing system?
- Who has final authority to approve an invoice for payment?

## 2. Assumptions made for this prototype

Since the above requirements were not fully specified, I made the following assumptions to build a working prototype.

| Area | Assumption |
|---|---|
| Upload format | One invoice is uploaded at a time. |
| Supported files | PDF, JPG and PNG are supported. |
| File size | Maximum upload size is 10 MB. |
| PDF processing | Text-based PDFs use direct text extraction; scanned PDFs use OCR. |
| Image processing | JPG and PNG files are processed using OCR. |
| AI extraction | Google Gemini is used to extract structured invoice information. |
| Missing values | Missing or ambiguous values are not guessed; they are represented as null or flagged for review. |
| Currency | Currency is extracted when available and is not assumed when missing. |
| Mandatory fields | Vendor name, invoice number, invoice date, currency and total are checked. |
| Calculations | Line-item amounts, subtotal and total are checked using deterministic rules. |
| Tax calculation | The prototype assumes subtotal plus tax should equal the total, without additional adjustments. |
| Human review | A clerk can correct extracted invoice information and re-run verification. |
| Approval | Passing verification checks does not mean the invoice is approved or paid. |
| AI privacy | Third-party AI processing is assumed to be acceptable only for prototype data, subject to council approval and appropriate data protection arrangements. |
| Persistence | Database-backed invoice history and long-term storage are outside the current prototype scope. |

## 3. Decisions and trade-offs

### AI extraction with deterministic validation

I used Gemini for extracting structured information because invoice layouts and formats can vary.

However, I did not rely on AI alone to determine whether an invoice is correct. I implemented deterministic checks for mandatory fields, dates, line-item calculations and invoice totals.

This separation makes the verification process more predictable and easier to explain.

### Human-in-the-loop review

The system highlights missing information, inconsistencies and uncertainties. Clerks can edit extracted values and re-verify the corrected data.

The system does not automatically approve or initiate payment for invoices.

### Prototype scope

I prioritized the core workflow of uploading, extracting, validating and correcting invoices rather than building a complete enterprise financial management system.

## 4. Outstanding questions before production

The following decisions would need to be confirmed before deploying this solution for actual council invoices:

- Final invoice validation and tax rules.
- Historical invoice access and duplicate detection requirements.
- Approved AI provider and data processing arrangements.
- Authentication, authorization and audit requirements.
- Document storage, encryption and retention policies.
- Integration with the council's existing accounting and payment systems.
- Final approval responsibilities and workflow.