
import { Bell, Search } from "lucide-react";

export default function Header() {
  return (
    <header className="flex h-20 items-center justify-between border-b border-slate-200 bg-white px-8">
      <div>
        <h2 className="text-lg font-semibold text-slate-800">
          Accounts Workspace
        </h2>
        <p className="text-xs text-slate-500">
          Invoice processing and verification
        </p>
      </div>

      <div className="flex items-center gap-5">
        <div className="hidden items-center gap-2 rounded-lg border border-slate-200 px-3 py-2 md:flex">
          <Search size={17} className="text-slate-400" />
          <input
            type="text"
            placeholder="Search invoices..."
            className="w-40 text-sm outline-none"
          />
        </div>

        <button className="relative rounded-lg p-2 text-slate-500 hover:bg-slate-100">
          <Bell size={21} />
          <span className="absolute right-1 top-1 h-2 w-2 rounded-full bg-red-500" />
        </button>

        <div className="flex items-center gap-3 border-l border-slate-200 pl-5">
          <div className="flex h-9 w-9 items-center justify-center rounded-full bg-blue-100 font-semibold text-blue-700">
            AC
          </div>
          <div className="hidden sm:block">
            <p className="text-sm font-semibold text-slate-800">
              Accounts Clerk
            </p>
            <p className="text-xs text-slate-500">
              Council Finance
            </p>
          </div>
        </div>
      </div>
    </header>
  );
}
