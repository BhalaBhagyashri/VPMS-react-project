import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext.jsx';

export default function Topbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const initials = user.name
    .split(' ')
    .map((p) => p[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  return (
    <header className="h-16 shrink-0 bg-[#162f6a] border-b border-[#214aab] flex items-center justify-between px-6 shadow-md">
      <div>
        <div className="text-sm font-semibold text-white">
          {user.role.label}
        </div>
      </div>

      <div className="flex items-center gap-4">
        <div className="text-right hidden sm:block">
          <div className="text-sm font-medium text-white">
            {user.name}
          </div>
          <div className="text-xs text-blue-200">
            {user.email}
          </div>
        </div>

        <div className="w-9 h-9 rounded-full bg-white text-blue-900 flex items-center justify-center text-xs font-bold">
          {initials}
        </div>

        <button
          onClick={handleLogout}
          className="px-4 py-2 rounded-lg border border-white text-white hover:bg-white hover:text-blue-900 transition duration-200"
        >
          Log out
        </button>
      </div>
    </header>
  );
}