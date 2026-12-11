const roundMoney = (value) => Math.round((value + Number.EPSILON) * 100) / 100;

const isValidDate = (value) => {
  if (!value || !/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return false;
  }

  const date = new Date(`${value}T00:00:00.000Z`);

  return (
    !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value
  );
};

const amountsMatch = (first, second) =>
  Math.abs(roundMoney(first) - roundMoney(second)) <= 0.02;

export function verifyInvoice(invoice) {
  const checks = [];

  const addCheck = (code, label, status, message) => {
    checks.push({ code, label, status, message });
  };

  // 1. Required fields
  const requiredFields = [
    ["vendorName", "Vendor name"],
    ["invoiceNumber", "Invoice number"],
    ["invoiceDate", "Invoice date"],
    ["currency", "Currency"],
    ["total", "Invoice total"],
  ];

  for (const [field, label] of requiredFields) {
    const value = invoice[field];

    const missing =
      value === null ||
      value === undefined ||
      (typeof value === "string" && value.trim() === "");

    addCheck(
      `required_${field}`,
      label,
      missing ? "failed" : "passed",
      missing ? `${label} is missing.` : `${label} is present.`,
    );
  }

  // 2. Date validation
  if (invoice.invoiceDate !== null) {
    const valid = isValidDate(invoice.invoiceDate);

    addCheck(
      "invoice_date",
      "Invoice date format",
      valid ? "passed" : "failed",
      valid
        ? "Invoice date is valid."
        : "Invoice date is invalid or ambiguous.",
    );
  }

  if (invoice.dueDate !== null) {
    const valid = isValidDate(invoice.dueDate);

    addCheck(
      "due_date",
      "Due date format",
      valid ? "passed" : "failed",
      valid ? "Due date is valid." : "Due date is invalid.",
    );

    if (valid && isValidDate(invoice.invoiceDate)) {
      const dueDate = new Date(`${invoice.dueDate}T00:00:00.000Z`);
      const invoiceDate = new Date(`${invoice.invoiceDate}T00:00:00.000Z`);

      const correctOrder = dueDate >= invoiceDate;

      addCheck(
        "date_order",
        "Invoice and due date order",
        correctOrder ? "passed" : "failed",
        correctOrder
          ? "Due date is not before invoice date."
          : "Due date is before invoice date.",
      );
    }
  }

  // 3. Amount validation
  const amountFields = [
    ["subtotal", "Subtotal"],
    ["tax", "Tax"],
    ["total", "Invoice total"],
  ];

  for (const [field, label] of amountFields) {
    const value = invoice[field];

    if (value !== null && value !== undefined) {
      const valid = Number.isFinite(value) && value >= 0;

      addCheck(
        `amount_${field}`,
        `${label} validation`,
        valid ? "passed" : "failed",
        valid
          ? `${label} is non-negative.`
          : `${label} is negative or invalid.`,
      );
    }
  }

  // 4. Line-item checks
  let allLineAmountsAvailable = invoice.lineItems.length > 0;

  for (const [index, item] of invoice.lineItems.entries()) {
    if (item.quantity !== null && item.quantity < 0) {
      addCheck(
        `line_${index + 1}_quantity`,
        `Line ${index + 1} quantity`,
        "failed",
        "Line-item quantity cannot be negative.",
      );
    }

    if (item.unitPrice !== null && item.unitPrice < 0) {
      addCheck(
        `line_${index + 1}_unit_price`,
        `Line ${index + 1} unit price`,
        "failed",
        "Line-item unit price cannot be negative.",
      );
    }

    if (item.amount !== null && item.amount < 0) {
      addCheck(
        `line_${index + 1}_amount`,
        `Line ${index + 1} amount`,
        "failed",
        "Line-item amount cannot be negative.",
      );
    }

    if (
      item.quantity === null ||
      item.unitPrice === null ||
      item.amount === null
    ) {
      allLineAmountsAvailable = false;
      continue;
    }

    const calculatedAmount = item.quantity * item.unitPrice;
    const matches = amountsMatch(calculatedAmount, item.amount);

    addCheck(
      `line_${index + 1}_calculation`,
      `Line ${index + 1} calculation`,
      matches ? "passed" : "failed",
      matches
        ? "Quantity multiplied by unit price matches the line amount."
        : `Expected ${roundMoney(calculatedAmount)}, but extracted ${item.amount}.`,
    );
  }

  // 5. Compare line-item sum with subtotal
  if (invoice.subtotal !== null && allLineAmountsAvailable) {
    const lineItemSum = roundMoney(
      invoice.lineItems.reduce((sum, item) => sum + item.amount, 0),
    );

    const matches = amountsMatch(lineItemSum, invoice.subtotal);

    addCheck(
      "subtotal_calculation",
      "Line items versus subtotal",
      matches ? "passed" : "failed",
      matches
        ? "Line-item amounts match the subtotal."
        : `Line items total ${lineItemSum}, but subtotal is ${invoice.subtotal}.`,
    );
  }

  // 6. Compare subtotal + tax with total
  if (
    invoice.subtotal !== null &&
    invoice.tax !== null &&
    invoice.total !== null
  ) {
    const calculatedTotal = roundMoney(invoice.subtotal + invoice.tax);
    const matches = amountsMatch(calculatedTotal, invoice.total);

    addCheck(
      "total_calculation",
      "Subtotal plus tax",
      matches ? "passed" : "failed",
      matches
        ? "Subtotal plus tax matches the invoice total."
        : `Expected ${calculatedTotal}, but extracted total is ${invoice.total}.`,
    );
  }

  // 7. Gemini uncertainty checks
  if (invoice.uncertainties.length > 0) {
    addCheck(
      "ai_uncertainties",
      "AI extraction uncertainties",
      "warning",
      invoice.uncertainties.join(" "),
    );
  } else {
    addCheck(
      "ai_uncertainties",
      "AI extraction uncertainties",
      "passed",
      "Gemini did not report any uncertainties.",
    );
  }

  const hasIssues = checks.some((check) => check.status !== "passed");

  return {
    status: hasIssues ? "needs_attention" : "ready_for_review",
    checks,
    summary: {
      totalChecks: checks.length,
      passed: checks.filter((check) => check.status === "passed").length,
      failed: checks.filter((check) => check.status === "failed").length,
      warnings: checks.filter((check) => check.status === "warning").length,
    },
  };
}
