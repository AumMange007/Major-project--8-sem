import { Link, Outlet } from 'react-router-dom';
import Logo from '../components/Logo.jsx';

/** Split screen for login/register: Midnight navy brand panel + form area. */
export default function AuthLayout() {
  return (
    <div className="grid min-h-screen lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)]">
      <aside className="hidden flex-col justify-between bg-navy-900 p-12 text-white lg:flex border-r border-navy-800">
        <Logo light />
        <div>
          <p className="font-sans text-4xl font-bold leading-tight">Buy, sell, rent and hire without leaving Rajkot.</p>
          <p lang="gu" className="mt-5 text-lg font-semibold text-teal-400">
            રાજકોટ માટે, રાજકોટ તરફથી
          </p>
        </div>
        <p className="text-sm text-slate-400">One account for browsing, posting and replying.</p>
      </aside>

      <div className="flex flex-col bg-slate-50 px-5 py-8 sm:px-10">
        <div className="flex items-center justify-between lg:justify-end">
          <div className="lg:hidden">
            <Logo />
          </div>
          <Link to="/" className="text-sm font-semibold text-slate-500 hover:text-navy-900">
            Back to home
          </Link>
        </div>
        <div className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center py-10">
          <div className="rounded-3xl border border-slate-200 bg-white p-8 sm:p-10 shadow-sm">
            <Outlet />
          </div>
        </div>
      </div>
    </div>
  );
}
