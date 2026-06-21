import { Link, useLocation } from 'react-router-dom';
import { Camera, ShieldCheck, Home } from 'lucide-react';

const Navbar = () => {
  const location = useLocation();
  const isAdminRoute = location.pathname.startsWith('/admin');

  return (
    <nav className="fixed top-0 inset-x-0 z-50 border-b border-surface-border/50 backdrop-blur-md"
         style={{ background: 'rgba(15, 15, 26, 0.85)' }}>
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        <div className="flex items-center justify-between h-16">
          {/* Brand */}
          <Link to="/" className="flex items-center gap-2.5 group">
            <div className="w-9 h-9 rounded-xl flex items-center justify-center"
                 style={{ background: 'linear-gradient(135deg, #6366f1, #8b5cf6)' }}>
              <Camera size={18} className="text-white" />
            </div>
            <div className="hidden sm:block">
              <p className="font-display font-bold text-white leading-none text-base group-hover:text-brand-300 transition-colors">
                SmartAttend
              </p>
              <p className="text-xs text-gray-500 leading-none mt-0.5">Face Registration</p>
            </div>
          </Link>

          {/* Navigation Links */}
          <div className="flex items-center gap-2">
            {!isAdminRoute ? (
              <Link
                to="/admin/login"
                className="flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-medium text-gray-400 hover:text-white hover:bg-surface-elevated transition-all duration-300"
              >
                <ShieldCheck size={16} />
                <span className="hidden sm:inline">Admin</span>
              </Link>
            ) : (
              <Link
                to="/"
                className="flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-medium text-gray-400 hover:text-white hover:bg-surface-elevated transition-all duration-300"
              >
                <Home size={16} />
                <span className="hidden sm:inline">Register</span>
              </Link>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
