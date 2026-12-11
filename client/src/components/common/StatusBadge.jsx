
export default function StatusBadge({ status }) {
  const styles = {
    "Ready for review": "bg-green-50 text-green-700",
    "Needs attention": "bg-amber-50 text-amber-700",
    "Potential duplicate": "bg-red-50 text-red-700",
    "Processing": "bg-blue-50 text-blue-700",
    "Approved": "bg-emerald-50 text-emerald-700",
  };

  return (
    <span
      className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${
        styles[status] || "bg-slate-100 text-slate-600"
      }`}
    >
      {status}
    </span>
  );
}
