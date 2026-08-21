import { Link, NavLink, Outlet, useNavigate } from "react-router-dom";
import { FiGrid, FiLogOut, FiArrowLeft, FiBox, FiUsers, FiSun, FiMoon, FiPackage } from "react-icons/fi";
import { useAuth } from "../../context/useAuth";
import { useTheme } from "../../context/useTheme";

const AdminLayout = () => {
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();

  const handleLogout = async () => {
    await logout();
    navigate("/login");
  };

  const linkClass = ({ isActive }) =>
    `flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
      isActive
        ? "bg-brand-50 dark:bg-brand-500/10 text-brand-600 dark:text-brand-400"
        : "text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-800"
    }`;

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950 flex transition-colors">
      <aside className="w-60 shrink-0 bg-white dark:bg-gray-900 border-r border-gray-100 dark:border-gray-800 flex flex-col transition-colors">
        <div className="h-16 flex items-center px-6 border-b border-gray-100 dark:border-gray-800">
          <Link to="/admin" className="text-xl font-extrabold tracking-tight text-brand-600 dark:text-brand-400">
            Shop<span className="text-gray-900 dark:text-gray-100">Ease</span>
          </Link>
        </div>

        <nav className="flex-1 px-3 py-4 space-y-1">
          <NavLink to="/admin" end className={linkClass}>
            <FiGrid size={18} />
            Dashboard
          </NavLink>
          <NavLink to="/admin/products" className={linkClass}>
            <FiBox size={18} />
            Products
          </NavLink>
          <NavLink to="/admin/orders" className={linkClass}>
            <FiPackage size={18} />
            Orders
          </NavLink>
          <NavLink to="/admin/users" className={linkClass}>
            <FiUsers size={18} />
            Users
          </NavLink>
        </nav>

        <div className="p-3 border-t border-gray-100 dark:border-gray-800 space-y-1">
          <Link
            to="/"
            className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors"
          >
            <FiArrowLeft size={18} />
            Back to store
          </Link>
          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-500/10 transition-colors"
          >
            <FiLogOut size={18} />
            Logout
          </button>
        </div>
      </aside>

      <div className="flex-1 min-w-0">
        <header className="h-16 bg-white dark:bg-gray-900 border-b border-gray-100 dark:border-gray-800 flex items-center justify-between px-6 transition-colors">
          <h1 className="text-lg font-bold text-gray-900 dark:text-gray-100">Admin Dashboard</h1>
          <div className="flex items-center gap-3">
            <button
              onClick={toggleTheme}
              className="p-2 rounded-full hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-700 dark:text-gray-300 transition-colors"
              aria-label="Toggle dark mode"
            >
              {theme === "dark" ? <FiSun size={18} /> : <FiMoon size={18} />}
            </button>
            <span className="text-sm text-gray-500 dark:text-gray-400">{user?.name}</span>
          </div>
        </header>
        <main className="p-6">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default AdminLayout;
