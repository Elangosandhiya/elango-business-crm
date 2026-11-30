import { HiOutlineMenu, HiOutlineLogout } from 'react-icons/hi';
import { useNavigate } from 'react-router-dom';

const Header = () => {
  const navigate = useNavigate();

  const handleLogout = () => {
    localStorage.removeItem('crm_token');
    navigate('/login', { replace: true });
  };

  return (
    <header className="flex h-16 items-center justify-between border-b bg-white px-6 shadow-sm">
      {/* Mobile menu toggle (Phase 2: wire to sidebar state) */}
      <button className="text-gray-500 lg:hidden">
        <HiOutlineMenu className="h-6 w-6" />
      </button>

      <h1 className="text-lg font-semibold text-gray-700">
        Elango Business CRM
      </h1>

      {/* Admin actions */}
      <button
        type="button"
        onClick={handleLogout}
        className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm text-gray-500 hover:bg-gray-100"
        title="Logout"
      >
        <HiOutlineLogout className="h-5 w-5" />
        <span className="hidden sm:inline">Logout</span>
      </button>
    </header>
  );
};

export default Header;
