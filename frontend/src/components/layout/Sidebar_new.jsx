import React from 'react';
import { NavLink } from 'react-router-dom';
import { 
  Home, Folder, FileText, BarChart, Settings, 
  Bell, HelpCircle, LogOut, X, Users
} from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';

const Sidebar = ({ isOpen, onClose }) => {
  const { user, logout } = useAuth();

  // In Sidebar.jsx
 const mainNavItems = [
   { name: 'Dashboard', icon: Home, path: '/dashboard' },
   { name: 'Documents', icon: Folder, path: '/documents' },
   { name: 'Shared with Me', icon: Users, path: '/shared' },  // Changed to '/shared'
   { name: 'Workspace', icon: FileText, path: '/workspace' },
   { name: 'Analytics', icon: BarChart, path: '/analytics' },
   { name: 'Settings', icon: Settings, path: '/settings' },
 ];

  const secondaryItems = [
    { name: 'Help & Support', icon: HelpCircle, path: '/help' },
    { name: 'Notifications', icon: Bell, path: '/notifications' },
  ];

  return (
    <>
      {/* Mobile Overlay */}
      {isOpen && (
        <div 
          className="fixed inset-0 bg-black bg-opacity-30 z-30 md:hidden"
          onClick={onClose}
        ></div>
      )}

      {/* Sidebar */}
      <div className={`
        fixed top-0 left-0 h-screen bg-white border-r border-gray-200 
        w-64 z-40 transform transition-transform duration-300 ease-in-out
        flex flex-col
        ${isOpen ? 'translate-x-0' : '-translate-x-full'}
        md:relative md:translate-x-0 md:z-30
      `}>

        {/* Close button for mobile */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-2 rounded-lg hover:bg-gray-100 md:hidden text-gray-600"
        >
          <X size={20} />
        </button>

        {/* UEW Logo */}
        <div className="p-6 border-b border-gray-200 flex-shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-gradient-to-br from-uew-blue to-uew-red rounded-lg flex items-center justify-center shadow-sm">
              <span className="text-white font-bold text-lg">UEW</span>
            </div>
            <div>
              <h2 className="font-bold text-sm text-gray-900">IT DMS</h2>
              <p className="text-xs text-gray-500">v1.0</p>
            </div>
          </div>
        </div>

        {/* Navigation - Scrollable */}
        <div className="flex-1 overflow-y-auto p-4">
          <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-3">
            Menu
          </p>
          <nav className="space-y-2">
            {mainNavItems.map((item) => (
              <NavLink
                key={item.name}
                to={item.path}
                onClick={onClose}
                className={({ isActive }) => `
                  flex items-center gap-3 px-4 py-3 rounded-lg transition-all
                  ${isActive 
                    ? 'bg-blue-600 text-white font-medium shadow-sm' 
                    : 'text-gray-700 hover:bg-gray-100'
                  }
                `}
              >
                <item.icon size={20} />
                <span className="text-sm">{item.name}</span>
              </NavLink>
            ))}
          </nav>

          {/* Secondary Navigation */}
          <div className="mt-8">
            <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-3">
              Support
            </p>
            <nav className="space-y-2">
              {secondaryItems.map((item) => (
                <NavLink
                  key={item.name}
                  to={item.path}
                  onClick={onClose}
                  className={({ isActive }) => `
                    flex items-center gap-3 px-4 py-3 rounded-lg transition-all
                    ${isActive 
                      ? 'bg-blue-600 text-white font-medium shadow-sm' 
                      : 'text-gray-700 hover:bg-gray-100'
                    }
                  `}
                >
                  <item.icon size={20} />
                  <span className="text-sm">{item.name}</span>
                </NavLink>
              ))}
            </nav>
          </div>
        </div>

        {/* User Section - Sticky Footer */}
        <div className="border-t border-gray-200 p-4 flex-shrink-0 bg-gray-50">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-purple-500 rounded-full flex items-center justify-center flex-shrink-0">
              <span className="text-white text-sm font-semibold">
                {user?.first_name?.charAt(0) || user?.username?.charAt(0) || 'U'}
              </span>
            </div>
            <div className="flex-1 min-w-0">
              <p className="font-medium text-gray-900 text-sm truncate">{user?.first_name || user?.username}</p>
              <p className="text-xs text-gray-600 truncate">{user?.email}</p>
            </div>
          </div>
          
          <button 
            onClick={() => {
              logout();
              onClose();
            }}
            className="w-full flex items-center gap-3 px-4 py-2 rounded-lg text-red-600 hover:bg-red-50 transition-colors text-sm font-medium"
          >
            <LogOut size={18} />
            <span>Logout</span>
          </button>
        </div>
      </div>
    </>
  );
};

export default Sidebar;