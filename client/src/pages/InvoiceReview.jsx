import { useLocation, useNavigate } from "react-router-dom";
import { ArrowLeft, AlertTriangle, CheckCircle, FileText } from "lucide-react";
import { useState } from "react";
import { verifyCorrectedInvoice } from "../services/api";

function StatusLabel({ status }) {
  const styles = {
    passed: "bg-green-100 text-green-700",
    failed: "bg-red-100 text-red-700",
    warning: "bg-amber-100 text-amber-700",
  };

  return (
    <span
      className={`rounded-full px-3 py-1 text-xs font-medium ${
        styles[status] || "bg-gray-100 text-gray-600"
      }`}
    >
      {status}
    </span>
  );
}

export default function InvoiceReview() {
  const location = useLocation();
  const navigate = useNavigate();

  const invoice = location.state?.invoice;
  // Preserve the original AI extraction
  const originalInvoiceData = invoice?.invoiceData;

  // Create a separate copy for clerk corrections
  const [editedData, setEditedData] = useState(() =>
    originalInvoiceData
      ? {
          ...originalInvoiceData,
          lineItems: originalInvoiceData.lineItems.map((item) => ({
            ...item,
          })),
          uncertainties: [...originalInvoiceData.uncertainties],
        }
      : null,
  );
  const [currentVerification, setCurrentVerification] = useState(
    invoice?.verification || null,
  );

  const [isVerifying, setIsVerifying] = useState(false);
  const [verificationError, setVerificationError] = useState("");
  const [verificationUpdated, setVerificationUpdated] = useState(false);
  const [hasUnverifiedChanges, setHasUnverifiedChanges] = useState(false);

  const handleFieldChange = (field, value) => {
    setEditedData((previous) => ({
      ...previous,
      [field]: value,
    }));

    setHasUnverifiedChanges(true);
    setVerificationUpdated(false);
  };

  const handleLineItemChange = (index, field, value) => {
  setEditedData((previous) => ({
    ...previous,
    lineItems: previous.lineItems.map((item, itemIndex) =>
      itemIndex === index
        ? { ...item, [field]: value }
        : item
    ),
  }));

  setHasUnverifiedChanges(true);
  setVerificationUpdated(false);
};

  const handleReverify = async () => {
    try {
      setIsVerifying(true);
      setVerificationError("");
      setVerificationUpdated(false);

      const response = await verifyCorrectedInvoice(editedData);

      if (response.success) {
        setCurrentVerification(response.data.verification);
        setHasUnverifiedChanges(false);
        setVerificationUpdated(true);
      }
    } catch (error) {
      setVerificationError(
        error.response?.data?.message || "Unable to verify corrected invoice.",
      );
    } finally {
      setIsVerifying(false);
    }
  };

  if (!invoice) {
    return (
      <div className="rounded-xl border bg-white p-8 text-center">
        <FileText className="mx-auto h-10 w-10 text-gray-400" />

        <h2 className="mt-4 text-lg font-semibold">No invoice selected</h2>

        <p className="mt-2 text-sm text-gray-500">
          Upload an invoice to view its extracted information.
        </p>

        <button
          onClick={() => navigate("/upload")}
          className="mt-5 rounded-lg bg-blue-600 px-5 py-2 text-white"
        >
          Upload invoice
        </button>
      </div>
    );
  }

  const data = originalInvoiceData;
  const verification = currentVerification;

  const hasVerificationIssues =
    verification &&
    (verification.status !== "ready_for_review" ||
      verification.summary.failed > 0 ||
      verification.summary.warnings > 0);

  const shouldShowReverify = hasVerificationIssues || hasUnverifiedChanges;

  const money = (value) => {
    if (value === null || value === undefined) return "Not extracted";

    return `${data.currency || ""} ${value}`;
  };

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <button
        onClick={() => navigate("/upload")}
        className="flex items-center gap-2 text-sm text-gray-500 hover:text-blue-600"
      >
        <ArrowLeft size={18} />
        Back to upload
      </button>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Invoice Review</h1>

          <p className="mt-1 text-sm text-gray-500">
            Review extracted information and verification results.
          </p>
        </div>

        <span
          className={`rounded-full px-4 py-2 text-sm font-semibold ${
            verification.status === "ready_for_review"
              ? "bg-green-100 text-green-700"
              : "bg-amber-100 text-amber-700"
          }`}
        >
          {verification.status === "ready_for_review"
            ? "Ready for clerk review"
            : "Needs attention"}
        </span>
      </div>

      <div className="grid gap-5 md:grid-cols-2">
        <section className="rounded-xl border bg-white p-6">
          <div className="mb-5 flex flex-wrap items-center justify-between gap-2">
            <h2 className="font-semibold text-gray-900">Invoice details</h2>

            <span className="text-xs text-gray-500">
              You can edit the extracted values
            </span>
          </div>

          <div className="space-y-4">
            {[
              { label: "Vendor", field: "vendorName", type: "text" },
              { label: "Invoice number", field: "invoiceNumber", type: "text" },
              { label: "Invoice date", field: "invoiceDate", type: "date" },
              { label: "Due date", field: "dueDate", type: "date" },
              { label: "Currency", field: "currency", type: "text" },
              { label: "Subtotal", field: "subtotal", type: "number" },
              { label: "Tax", field: "tax", type: "number" },
              { label: "Total", field: "total", type: "number" },
            ].map(({ label, field, type }) => {
              const changed = editedData[field] !== data[field];

              return (
                <div
                  key={field}
                  className="grid grid-cols-1 gap-2 border-b border-gray-100 pb-3 sm:grid-cols-[130px_1fr]"
                >
                  <label htmlFor={field} className="pt-2 text-sm text-gray-500">
                    {label}
                  </label>

                  <div>
                    <input
                      id={field}
                      type={type}
                      step={type === "number" ? "0.01" : undefined}
                      value={editedData[field] ?? ""}
                      onChange={(event) => {
                        const value = event.target.value;

                        handleFieldChange(
                          field,
                          type === "number"
                            ? value === ""
                              ? null
                              : Number(value)
                            : value,
                        );
                      }}
                      className={`w-full rounded-lg border px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-blue-200 ${
                        changed
                          ? "border-amber-400 bg-amber-50"
                          : "border-gray-200 bg-white"
                      }`}
                    />

                    {changed && (
                      <p className="mt-1 text-xs text-amber-700">
                        Manually edited
                      </p>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </section>
        <div className="space-y-4">
          {shouldShowReverify && (
            <div className="mt-5 border-t border-gray-100 pt-4">
              <button
                onClick={handleReverify}
                disabled={isVerifying}
                className="rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {isVerifying ? "Re-verifying..." : "Re-verify invoice"}
              </button>

              {hasUnverifiedChanges && (
                <p className="mt-2 text-xs text-amber-700">
                  Changes have not been verified yet.
                </p>
              )}

              {verificationUpdated && !hasVerificationIssues && (
                <p className="mt-2 text-sm text-green-700">
                  <CheckCircle size={16} className="mr-1 inline" />
                  All verification checks passed.
                </p>
              )}

              {verificationError && (
                <p className="mt-2 text-sm text-red-600">{verificationError}</p>
              )}
            </div>
          )}
        </div>

        <section className="rounded-xl border bg-white p-6">
          <h2 className="mb-4 font-semibold text-gray-900">
            Verification summary
          </h2>

          <div className="grid grid-cols-3 gap-2">
            <div className="rounded-lg bg-green-50 p-3 text-center">
              <p className="text-xl font-bold text-green-700">
                {verification.summary.passed}
              </p>
              <p className="text-xs text-green-700">Passed</p>
            </div>

            <div className="rounded-lg bg-red-50 p-3 text-center">
              <p className="text-xl font-bold text-red-700">
                {verification.summary.failed}
              </p>
              <p className="text-xs text-red-700">Failed</p>
            </div>

            <div className="rounded-lg bg-amber-50 p-3 text-center">
              <p className="text-xl font-bold text-amber-700">
                {verification.summary.warnings}
              </p>
              <p className="text-xs text-amber-700">Warnings</p>
            </div>
          </div>

          <div className="mt-5 space-y-4">
            {verification.checks.map((check) => (
              <div key={check.code} className="border-b border-gray-100 pb-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="text-sm font-medium text-gray-800">
                    {check.label}
                  </p>

                  <StatusLabel status={check.status} />
                </div>

                <p className="mt-1 text-sm text-gray-500">{check.message}</p>
              </div>
            ))}
          </div>
        </section>
      </div>

      <section className="rounded-xl border bg-white p-6">
        <h2 className="mb-4 font-semibold text-gray-900">
          Extracted line items
        </h2>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[600px] text-left text-sm">
            <thead className="border-b bg-gray-50 text-gray-500">
              <tr>
                <th className="p-3">Description</th>
                <th className="p-3">Quantity</th>
                <th className="p-3">Unit</th>
                <th className="p-3">Unit price</th>
                <th className="p-3">Amount</th>
              </tr>
            </thead>

            <tbody>
              {data.lineItems.map((item, index) => (
                <tr key={index} className="border-b">
                  <td className="p-3">{item.description}</td>
                  <td className="p-3">{item.quantity ?? "—"}</td>
                  <td className="p-3">{item.unit ?? "—"}</td>
                  <td className="p-3">{item.unitPrice ?? "—"}</td>
                  <td className="p-3">{item.amount ?? "—"}</td>
                </tr>
              ))}

              {data.lineItems.length === 0 && (
                <tr>
                  <td colSpan="5" className="p-5 text-center text-gray-400">
                    No line items were extracted.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>

      {data.uncertainties.length > 0 && (
        <section className="rounded-xl border border-amber-200 bg-amber-50 p-5">
          <div className="flex items-center gap-2 font-semibold text-amber-800">
            <AlertTriangle size={18} />
            AI extraction uncertainties
          </div>

          <ul className="mt-3 list-disc space-y-1 pl-6 text-sm text-amber-800">
            {data.uncertainties.map((item, index) => (
              <li key={index}>{item}</li>
            ))}
          </ul>
        </section>
      )}

      <section className="rounded-xl border bg-white p-5">
        <div className="flex items-center gap-2 font-medium text-gray-800">
          <CheckCircle size={18} />
          Processing information
        </div>

        <p className="mt-2 text-sm text-gray-500">
          File: {invoice.originalName}
        </p>

        <p className="text-sm text-gray-500">
          Extraction method: {invoice.extractionMethod}
        </p>

        {invoice.ocrConfidence !== null && (
          <p className="text-sm text-gray-500">
            OCR confidence: {invoice.ocrConfidence}%
          </p>
        )}
      </section>

      <div className="rounded-xl bg-blue-50 p-4 text-sm text-blue-800">
        These checks assist the clerk but do not establish invoice authenticity
        or authorize payment. Final review is required.
      </div>
    </div>
  );
}
