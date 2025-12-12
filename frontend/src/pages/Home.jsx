import { useState } from 'react';
import { useNavigate, useLocation, Outlet } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { toast } from 'react-toastify';

const Home = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  const currentPath = location.pathname.replace('/', '') || 'dashboard';

  const handleLogout = () => {
    logout();
    toast.info('You have been logged out successfully.');
    navigate('/login');
  };

  const menuItems = {
    SUPER_ADMIN: [
        { id: 'dashboard', label: 'Dashboard', icon: '📊', path: '/dashboard' },
        { id: 'users', label: 'Users', icon: '👥', path: '/users' },
        { id: 'wards', label: 'Wards', icon: '🏘️', path: '/wards' },
        { id: 'voters', label: 'Voters', icon: '🗳️', path: '/voters' },
        { id: 'elections', label: 'Elections', icon: '📋', path: '/elections' },
        { id: 'potential-voters', label: 'Potential Voters', icon: '⭐', path: '/potential-voters' },
        { id: 'my-casted-voters', label: 'My Casted Voters', icon: '✅', path: '/my-casted-voters' },
        { id: 'settings', label: 'Settings', icon: '⚙️', path: '/settings' },
    ],
    ADMIN: [
        { id: 'dashboard', label: 'Dashboard', icon: '📊', path: '/dashboard' },
        { id: 'users', label: 'Users', icon: '👥', path: '/users' },
        { id: 'wards', label: 'Wards', icon: '🏘️', path: '/wards' },
        { id: 'voters', label: 'Voters', icon: '🗳️', path: '/voters' },
        { id: 'elections', label: 'Elections', icon: '📋', path: '/elections' },
        { id: 'potential-voters', label: 'Potential Voters', icon: '⭐', path: '/potential-voters' },
        { id: 'my-casted-voters', label: 'My Casted Voters', icon: '✅', path: '/my-casted-voters' },
        { id: 'settings', label: 'Settings', icon: '⚙️', path: '/settings' },
    ],
    WARD: [
        { id: 'dashboard', label: 'Dashboard', icon: '📊', path: '/dashboard' },
        { id: 'voters', label: 'Voters', icon: '🗳️', path: '/voters' },
        { id: 'elections', label: 'Elections', icon: '📋', path: '/elections' },
        { id: 'potential-voters', label: 'Potential Voters', icon: '⭐', path: '/potential-voters' },
        { id: 'my-casted-voters', label: 'My Casted Voters', icon: '✅', path: '/my-casted-voters' },
        { id: 'settings', label: 'Settings', icon: '⚙️', path: '/settings' },
    ],
    MEMBER: [
        { id: 'dashboard', label: 'Dashboard', icon: '📊', path: '/dashboard' },
        { id: 'voters', label: 'Voters', icon: '🗳️', path: '/voters' },
        { id: 'elections', label: 'Elections', icon: '📋', path: '/elections' },
        { id: 'potential-voters', label: 'Potential Voters', icon: '⭐', path: '/potential-voters' },
        { id: 'my-casted-voters', label: 'My Casted Voters', icon: '✅', path: '/my-casted-voters' },
        { id: 'settings', label: 'Settings', icon: '⚙️', path: '/settings' },
    ]
  };

  const mobileMenuItems = [
    { id: 'dashboard', label: 'Dashboard', icon: '📊', path: '/dashboard' },
    { id: 'voters', label: 'Voters', icon: '🗳️', path: '/voters' },
    { id: 'elections', label: 'Elections', icon: '📋', path: '/elections' },
    { id: 'potential-voters', label: 'Potential Voters', icon: '⭐', path: '/potential-voters' },
    { id: 'my-casted-voters', label: 'My Casted Voters', icon: '✅', path: '/my-casted-voters' },
    // { id: 'settings', label: 'Settings', icon: '⚙️', path: '/settings' },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 flex">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex lg:flex-col w-64 bg-white border-r border-gray-200 shadow-sm">
        <div className="p-4 border-b border-gray-200">
          <h1 className="text-xl font-semibold text-gray-900">Star Panel</h1>
          <p className="text-xs text-gray-500 mt-1">Election System</p>
        </div>
        
        <nav className="flex-1 p-4">
          {menuItems?.[user?.role]?.map((item) => (
            <button
              key={item.id}
              onClick={() => navigate(item.path)}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg mb-2 transition-all ${
                currentPath === item.id
                  ? 'bg-gray-900 text-white'
                  : 'text-gray-700 hover:bg-gray-100'
              }`}
            >
              <span className="text-lg">{item.icon}</span>
              <span className="text-sm font-medium">{item.label}</span>
            </button>
          ))}
        </nav>
      </aside>

      {/* Mobile Sidebar Overlay */}
      {isSidebarOpen && (
        <div
          className="lg:hidden fixed inset-0 bg-black bg-opacity-50 z-40"
          onClick={() => setIsSidebarOpen(false)}
        />
      )}

      {/* Mobile Sidebar */}
      <aside
        className={`lg:hidden fixed top-0 left-0 h-full w-full bg-white shadow-xl z-50 transform transition-transform duration-300 ${
          isSidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="p-6 border-b border-gray-200 flex justify-between items-center">
          <div>
            <h1 className="text-xl font-semibold text-gray-900">Star Panel</h1>
            <p className="text-xs text-gray-500 mt-1">Election System</p>
          </div>
          <button
            onClick={() => setIsSidebarOpen(false)}
            className="text-gray-500 hover:text-gray-700"
          >
            ✕
          </button>
        </div>
        
        <nav className="p-4">
          {menuItems?.[user?.role]?.map((item) => (
            <button
              key={item.id}
              onClick={() => {
                navigate(item.path);
                setIsSidebarOpen(false);
              }}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg mb-2 transition-all ${
                currentPath === item.id
                  ? 'bg-gray-900 text-white'
                  : 'text-gray-700 hover:bg-gray-100'
              }`}
            >
              <span className="text-lg">{item.icon}</span>
              <span className="text-sm font-medium">{item.label}</span>
            </button>
          ))}
        </nav>

        <div className="absolute bottom-0 left-0 right-0 p-4 border-t border-gray-200">
          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-3 px-4 py-3 rounded-lg text-red-600 hover:bg-red-50 transition-all"
          >
            <span className="text-lg">🚪</span>
            <span className="text-sm font-medium">Sign Out</span>
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col max-w-[100%]">
        {/* Header */}
        <header className="bg-white border-b border-gray-200 shadow-sm">
          <div className="px-4 sm:px-6 lg:px-8 py-5">
            <div className="flex justify-between items-center">
              <button
                onClick={() => setIsSidebarOpen(true)}
                className="lg:hidden text-gray-700 hover:text-gray-900"
              >
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                </svg>
              </button>

              <h2 className="text-lg sm:text-xl font-semibold text-gray-900 lg:hidden">
                {menuItems?.[user?.role]?.find(item => item.id === currentPath)?.label}
              </h2>
              
              <div className="hidden lg:flex items-center gap-6 ml-auto">
                <div className="text-right">
                  <p className="text-sm font-medium text-gray-900">
                    {user?.firstName} {user?.lastName}
                  </p>
                  <p className="text-xs text-gray-500">{user?.role}</p>
                </div>
                <button
                  onClick={handleLogout}
                  className="px-4 py-2 text-sm text-gray-700 hover:text-gray-900 bg-gray-100 hover:bg-gray-200 rounded-lg transition-all font-medium"
                >
                  Sign Out
                </button>
              </div>

              <div className="lg:hidden w-6" /> {/* Spacer for mobile */}
            </div>
          </div>
        </header>

        {/* Main Content Area */}
        <main className="flex-1 px-4 sm:px-6 lg:px-8 py-6 sm:pt-8 pb-24 lg:pb-8 overflow-auto">
          <div className="max-w-7xl mx-auto">
            <Outlet />
          </div>
        </main>

        {/* Mobile Bottom Navigation */}
        <nav className="lg:hidden fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 shadow-lg z-30">
          <div className="grid grid-cols-5 gap-1">
            {mobileMenuItems.map((item) => (
              <button
                key={item.id}
                onClick={() => navigate(item.path)}
                className={`flex flex-col items-center justify-center py-3 transition-all ${
                  currentPath === item.id
                    ? 'text-gray-900 bg-gray-50'
                    : 'text-gray-500'
                }`}
              >
                <span className="text-xl mb-1">{item.icon}</span>
                <span className="text-xs font-medium">{item.label}</span>
              </button>
            ))}
          </div>
        </nav>
      </div>
    </div>
  );
};

export default Home;
