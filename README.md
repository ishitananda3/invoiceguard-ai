# InvoiceGuard AI: Ishita Nanda

## The problem, in my words

City council clerks receive invoices in different formats, including digital PDFs and scanned documents. Manually reviewing every invoice takes time and increases the possibility of missing incorrect amounts, incomplete information, or duplicate invoices.

I built InvoiceGuard AI to help clerks extract invoice information automatically, validate important fields and calculations, and identify invoices that need human attention.

The goal is to assist the clerk, not replace their judgment. AI-extracted information is never automatically approved or paid.

## Questions I asked (and the answers), and questions I'd still ask

I documented the questions, assumptions, and outstanding questions in [QUESTIONS_AND_ASSUMPTIONS.md](./QUESTIONS_AND_ASSUMPTIONS.md).

Some important questions I would ask the council:

- Which invoice formats and file sizes should be supported?
- Which currencies and tax rules are applicable?
- What fields are mandatory for an invoice?
- Is there access to historical paid invoices for duplicate detection?
- Are third-party AI services permitted to process invoice data?
- What are the data retention and access-control requirements?
- Does the council have an existing payment or accounting system?

## Assumptions I made

- One invoice is uploaded at a time.
- PDF, JPG and PNG formats are supported.
- Missing or ambiguous information is flagged for human review.
- Currency is not guessed if it cannot be extracted.
- Verification checks identify potential issues but do not approve invoices.
- A clerk makes the final decision.
- Gemini is used for the prototype, subject to the council's data privacy and security approval.

## What I built and how to run it

### Features

- Upload digital PDFs and scanned invoices.
- Extract text using PDF parsing and OCR.
- Extract structured invoice information using Google Gemini.
- Validate required fields, dates, line-item calculations and invoice totals.
- Highlight missing information, inconsistencies and uncertainties.
- Allow clerks to edit extracted invoice details and line items.
- Re-verify corrected invoice information.

### Technology stack

**Frontend:** React, Vite, Tailwind CSS, Axios

**Backend:** Node.js, Express.js

**AI extraction:** Google Gemini API

**OCR and document processing:** Tesseract.js, pdf-parse, PDF.js, Sharp

**Validation:** Zod

### Prerequisites

- Node.js and npm
- Google Gemini API key

### Installation

**1. Clone the repository**

```bash
git clone https://github.com/YOUR_USERNAME/invoiceguard-ai.git
cd invoiceguard-ai
```

**2. Install backend dependencies**

```bash
cd server
npm install
```

**3. Configure backend environment variables**

Create a `.env` file inside the `server` folder:

```env
PORT=5000
CLIENT_URL=http://localhost:5173
GEMINI_API_KEY=your_gemini_api_key
GEMINI_MODEL=gemini-3.5-flash-lite
```

Replace `your_gemini_api_key` with your own Gemini API key.

**4. Start the backend**

```bash
npm run dev
```

The backend runs at:

`http://localhost:5000`

**5. Install frontend dependencies**

Open a second terminal from the project root:

```bash
cd client
npm install
```

**6. Configure frontend environment variables**

Create `client/.env`:

```env
VITE_API_URL=http://localhost:5000/api
```

**7. Start the frontend**

```bash
npm run dev
```

Open the application at:

`http://localhost:5173`

### Running the application

Start both servers in separate terminals:

- Backend: `cd server && npm run dev`
- Frontend: `cd client && npm run dev`

The Gemini API key must remain on the backend and must never be exposed in frontend code.

## How I checked it works

I tested the application using digital PDFs, scanned PDFs and image invoices.

Testing included:
- Successful extraction of invoice information.
- Missing mandatory fields.
- Incorrect invoice totals.
- Incorrect line-item calculations.
- Missing or uncertain extracted information.
- Manual corrections followed by re-verification.

Detailed test cases, observed errors and verification methods are documented in [VERIFICATION_LOG.md](./VERIFICATION_LOG.md).

## How I used AI tools

I used ChatGPT as a development assistant to:
- Plan the application architecture and development milestones.
- Understand document extraction and validation workflows.
- Debug implementation issues.
- Review code and improve the human-review workflow.

I used the Google Gemini API within the application to extract structured invoice information from document text.

OCR and deterministic validation checks are used alongside AI extraction rather than relying entirely on AI-generated results.

## What I'd do next with more time

- Implement reliable duplicate invoice detection using historical invoice records.
- Add persistent invoice storage and review history.
- Introduce role-based access and audit logs.
- Improve support for complex invoice layouts and multiple tax structures.
- Add secure document storage and retention controls.
- Deploy the application and add automated backend and frontend tests.

## Demo

https://www.loom.com/share/a9a5faa440384899b93f707ef4e57326