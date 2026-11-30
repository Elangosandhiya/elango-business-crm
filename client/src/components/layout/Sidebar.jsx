import { NavLink } from 'react-router-dom';
import {
  HiOutlineViewGrid,
  HiOutlineOfficeBuilding,
  HiOutlineTag,
} from 'react-icons/hi';

const navItems = [
  { to: '/',           label: 'Dashboard',  icon: HiOutlineViewGrid },
  { to: '/businesses', label: 'Businesses', icon: HiOutlineOfficeBuilding },
  { to: '/categories', label: 'Categories', icon: HiOutlineTag },
];

const Sidebar = () => {
  return (
    <aside className="hidden w-64 flex-shrink-0 flex-col bg-sidebar text-white lg:flex">
      {/* Brand */}
      <div className="flex h-16 items-center gap-2 px-6 border-b border-white/10">
        <span className="text-xl font-bold tracking-tight">Elango</span>
        <span className="text-xs font-medium text-primary-300">CRM</span>
      </div>

      {/* Navigation */}
      <nav className="mt-6 flex-1 space-y-1 px-3">
        {navItems.map(({ to, label, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            end={to === '/'}
            className={({ isActive }) =>
              `flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors ${
                isActive
                  ? 'bg-primary-600 text-white'
                  : 'text-gray-300 hover:bg-sidebar-light hover:text-white'
              }`
            }
          >
            <Icon className="h-5 w-5" />
            {label}
          </NavLink>
        ))}
      </nav>

      {/* Footer */}
      <div className="border-t border-white/10 px-6 py-4 text-xs text-gray-500">
        © 2026 Elango CRM
      </div>
    </aside>
  );
};

export default Sidebar;
