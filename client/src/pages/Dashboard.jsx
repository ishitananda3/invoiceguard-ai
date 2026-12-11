
import {
  FileText,
  Clock,
  AlertTriangle,
  CheckCircle,
  Upload,
  ArrowRight,
} from "lucide-react";

import { useNavigate } from "react-router-dom";
import StatCard from "../components/dashboard/StatCard";
import RecentInvoices from "../components/dashboard/RecentInvoices";

export default function Dashboard() {
  const navigate = useNavigate();

  return (
    <div className="space-y-8">

      {/* Page heading */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">
            Dashboard
          </h1>

          <p className="mt-1 text-sm text-slate-500">
            Overview of your invoice processing activity.
          </p>
        </div>

        <button
          onClick={() => navigate("/upload")}
          className="flex items-center justify-center gap-2 rounded-lg bg-blue-600 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700"
        >
          <Upload size={18} />
          Upload Invoice
        </button>
      </div>

      {/* Statistics */}
      <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">

        <StatCard
          title="Total Invoices"
          value="248"
          description="All invoices received"
          icon={FileText}
          color="bg-blue-50 text-blue-600"
        />

        <StatCard
          title="Pending Review"
          value="18"
          description="Require clerk verification"
          icon={Clock}
          color="bg-amber-50 text-amber-600"
        />

        <StatCard
          title="Potential Duplicates"
          value="3"
          description="Require duplicate investigation"
          icon={AlertTriangle}
          color="bg-red-50 text-red-600"
        />

        <StatCard
          title="Reviewed"
          value="227"
          description="Clerk review completed"
          icon={CheckCircle}
          color="bg-green-50 text-green-600"
        />

      </div>

      {/* Main content */}
      <RecentInvoices />

      {/* Information section */}
      <div className="rounded-xl border border-blue-100 bg-blue-50 p-5">
        <div className="flex items-start gap-3">
          <div className="rounded-lg bg-white p-2 text-blue-600">
            <CheckCircle size={21} />
          </div>

          <div className="flex-1">
            <h3 className="font-semibold text-slate-900">
              AI-powered invoice verification
            </h3>

            <p className="mt-1 text-sm leading-6 text-slate-600">
              Invoices are automatically analyzed for missing
              information, calculation mismatches and potential
              duplicates. Final payment decisions remain with
              authorized council staff.
            </p>

            <button
              onClick={() => navigate("/upload")}
              className="mt-3 flex items-center gap-2 text-sm font-semibold text-blue-700 hover:text-blue-900"
            >
              Process a new invoice
              <ArrowRight size={16} />
            </button>
          </div>
        </div>
      </div>

    </div>
  );
}
