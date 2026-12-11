
import { useNavigate } from "react-router-dom";
import { Eye } from "lucide-react";
import StatusBadge from "../common/StatusBadge";

const invoices = [
  {
    id: "INV-1024",
    vendor: "ABC Office Supplies",
    date: "08 Dec 2026",
    amount: "₹11,800",
    status: "Ready for review",
  },
  {
    id: "INV-1025",
    vendor: "City Electricals",
    date: "08 Dec 2026",
    amount: "₹24,500",
    status: "Needs attention",
  },
  {
    id: "INV-1026",
    vendor: "Metro Stationery",
    date: "07 Dec 2026",
    amount: "₹8,200",
    status: "Potential duplicate",
  },
  {
    id: "INV-1027",
    vendor: "Greenfield Services",
    date: "07 Dec 2026",
    amount: "₹15,600",
    status: "Ready for review",
  },
];

export default function RecentInvoices() {
  const navigate = useNavigate();

  return (
    <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
      <div className="flex items-center justify-between border-b border-slate-100 p-5">
        <div>
          <h3 className="font-semibold text-slate-900">
            Recent Invoices
          </h3>
          <p className="mt-1 text-xs text-slate-500">
            Latest processed supplier invoices
          </p>
        </div>

        <button
          onClick={() => navigate("/history")}
          className="text-sm font-semibold text-blue-600 hover:text-blue-800"
        >
          View all
        </button>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="bg-slate-50 text-xs uppercase text-slate-500">
            <tr>
              <th className="px-5 py-4">Invoice</th>
              <th className="px-5 py-4">Vendor</th>
              <th className="px-5 py-4">Date</th>
              <th className="px-5 py-4">Amount</th>
              <th className="px-5 py-4">Status</th>
              <th className="px-5 py-4">Action</th>
            </tr>
          </thead>

          <tbody className="divide-y divide-slate-100">
            {invoices.map((invoice) => (
              <tr
                key={invoice.id}
                className="hover:bg-slate-50"
              >
                <td className="whitespace-nowrap px-5 py-4 font-semibold text-slate-800">
                  {invoice.id}
                </td>

                <td className="whitespace-nowrap px-5 py-4 text-slate-600">
                  {invoice.vendor}
                </td>

                <td className="whitespace-nowrap px-5 py-4 text-slate-500">
                  {invoice.date}
                </td>

                <td className="whitespace-nowrap px-5 py-4 font-medium text-slate-800">
                  {invoice.amount}
                </td>

                <td className="whitespace-nowrap px-5 py-4">
                  <StatusBadge status={invoice.status} />
                </td>

                <td className="px-5 py-4">
                  <button
                    onClick={() => navigate(`/review/${invoice.id}`)}
                    className="rounded-lg p-2 text-slate-500 hover:bg-blue-50 hover:text-blue-600"
                    title="View invoice"
                  >
                    <Eye size={18} />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
