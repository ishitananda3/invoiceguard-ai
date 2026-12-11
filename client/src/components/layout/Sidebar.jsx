
import { NavLink } from "react-router-dom";
import {
  LayoutDashboard,
  Upload,
  FileText,
  ShieldCheck,
  Settings,
  FileSearch,
} from "lucide-react";

const menuItems = [
  { name: "Dashboard", path: "/", icon: LayoutDashboard },
  { name: "Upload Invoice", path: "/upload", icon: Upload },
  { name: "Invoice History", path: "/history", icon: FileText },
];

export default function Sidebar() {
  return (
    <aside className="fixed left-0 top-0 z-30 flex h-screen w-64 flex-col border-r border-slate-200 bg-white">
      {/* Logo */}
      <div className="flex h-20 items-center gap-3 border-b border-slate-100 px-6">
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-600 text-white">
          <ShieldCheck size={24} />
        </div>

        <div>
          <h1 className="text-xl font-bold text-slate-900">
            InvoiceGuard
          </h1>
          <p className="text-xs text-slate-500">
            AI Invoice Verification
          </p>
        </div>
      </div>

      {/* Navigation */}
      <div className="flex-1 px-4 py-6">
        <p className="mb-4 px-3 text-xs font-semibold uppercase tracking-wider text-slate-400">
          Workspace
        </p>

        <nav className="space-y-2">
          {menuItems.map((item) => {
            const Icon = item.icon;

            return (
              <NavLink
                key={item.path}
                to={item.path}
                end={item.path === "/"}
                className={({ isActive }) =>
                  `flex items-center gap-3 rounded-lg px-3 py-3 text-sm font-medium transition ${
                    isActive
                      ? "bg-blue-50 text-blue-700"
                      : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
                  }`
                }
              >
                <Icon size={19} />
                {item.name}
              </NavLink>
            );
          })}
        </nav>

        <div className="mt-9">
          <p className="mb-4 px-3 text-xs font-semibold uppercase tracking-wider text-slate-400">
            System
          </p>

          <div className="flex cursor-pointer items-center gap-3 rounded-lg px-3 py-3 text-sm text-slate-600 hover:bg-slate-50">
            <Settings size={19} />
            Settings
          </div>
        </div>
      </div>

      {/* Bottom section */}
      <div className="border-t border-slate-100 p-4">
        <div className="rounded-xl bg-slate-50 p-4">
          <div className="flex items-center gap-2">
            <FileSearch size={18} className="text-blue-600" />
            <span className="text-sm font-semibold text-slate-800">
              AI Processing
            </span>
          </div>
          <p className="mt-2 text-xs leading-5 text-slate-500">
            Invoice extraction and verification powered by AI.
          </p>
        </div>
      </div>
    </aside>
  );
}
