import React, { useState, useRef, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { Menu, X, ChevronDown, User, Settings, LogOut, CreditCard } from 'lucide-react';

const Header = () => {
  const { user, profile, signOut } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isProfileDropdownOpen, setIsProfileDropdownOpen] = useState(false);
  const [isAdminDropdownOpen, setIsAdminDropdownOpen] = useState(false);
  const profileDropdownRef = useRef(null);
  const adminDropdownRef = useRef(null);

  // Close dropdowns when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (profileDropdownRef?.current && !profileDropdownRef?.current?.contains(event?.target)) {
        setIsProfileDropdownOpen(false);
      }
      if (adminDropdownRef?.current && !adminDropdownRef?.current?.contains(event?.target)) {
        setIsAdminDropdownOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleSignOut = async () => {
    const { error } = await signOut();
    if (!error) {
      navigate('/login');
    }
  };

  const isActive = (path) => {
    return location?.pathname === path || location?.pathname?.startsWith(path + '/');
  };

  const navLinks = [
    { path: '/', label: 'Home', public: true },
    { path: '/events', label: 'Events', public: true },
    { path: '/directory', label: 'Directory', public: true },
    { path: '/blogs', label: 'Blogs', public: true },
    { path: '/dashboard', label: 'Dashboard', public: false },
    // { path: '/messages', label: 'Messages', public: false },
    { path: '/j4e-pro-packages', label: 'Upgrade', public: false },
  ];

  const adminLinks = [
    { path: '/admin-dashboard', label: 'Admin Dashboard' },
    { path: '/content-management', label: 'Content' },
    { path: '/admin-settings', label: 'Settings' },
  ];

  const handleAdminLinkClick = (path) => {
    // Verify admin role before navigation
    if (profile?.role !== 'admin') {
      console.error('Admin access denied - insufficient permissions');
      return;
    }
    
    setIsAdminDropdownOpen(false);
    setIsProfileDropdownOpen(false);
    
    // Force navigation with replace to ensure clean route transition
    navigate(path, { replace: true });
  };

  return (
    <header className="bg-white shadow-sm sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          {/* Logo */}
          <Link to="/" className="flex items-center">
            <span className="text-2xl font-bold text-blue-600">J4E</span>
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center space-x-8">
            {navLinks?.map((link) => {
              if (!link?.public && !user) return null;
              return (
                <Link
                  key={link?.path}
                  to={link?.path}
                  className={`text-sm font-medium transition-colors ${
                    isActive(link?.path)
                      ? 'text-blue-600' :'text-gray-700 hover:text-blue-600'
                  }`}
                >
                  {link?.label}
                </Link>
              );
            })}

            {/* Admin Dropdown - only show if user has admin role */}
            {user && profile?.role === 'admin' && (
              <div className="relative" ref={adminDropdownRef}>
                <button
                  onClick={() => setIsAdminDropdownOpen(!isAdminDropdownOpen)}
                  className="flex items-center space-x-1 text-sm font-medium text-gray-700 hover:text-blue-600"
                >
                  <span>Admin</span>
                  <ChevronDown className="w-4 h-4" />
                </button>
                {isAdminDropdownOpen && (
                  <div className="absolute right-0 mt-2 w-48 bg-white rounded-md shadow-lg py-1 ring-1 ring-black ring-opacity-5 z-[60]">
                    {adminLinks?.map((link) => (
                      <button
                        key={link?.path}
                        onClick={() => handleAdminLinkClick(link?.path)}
                        className="block w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                      >
                        {link?.label}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            )}
          </nav>

          {/* User Menu */}
          <div className="flex items-center space-x-4">
            {user ? (
              <div className="relative" ref={profileDropdownRef}>
                <button
                  onClick={() => setIsProfileDropdownOpen(!isProfileDropdownOpen)}
                  className="flex items-center space-x-2 focus:outline-none"
                >
                  <div className="w-8 h-8 bg-blue-600 rounded-full flex items-center justify-center">
                    <span className="text-white text-sm font-medium">
                      {profile?.full_name?.charAt(0)?.toUpperCase() || 'U'}
                    </span>
                  </div>
                  <ChevronDown className="w-4 h-4 text-gray-600" />
                </button>

                {isProfileDropdownOpen && (
                  <div className="absolute right-0 mt-2 w-64 bg-white rounded-md shadow-lg py-1 ring-1 ring-black ring-opacity-5 z-50">
                    <div className="px-4 py-3 border-b border-gray-200">
                      <p className="text-sm font-medium text-gray-900">
                        {profile?.full_name || 'User'}
                      </p>
                      <p className="text-xs text-gray-500">{user?.email}</p>
                      {profile?.role && (
                        <span className="inline-block mt-1 px-2 py-1 text-xs font-medium bg-blue-100 text-blue-800 rounded">
                          {profile?.role}
                        </span>
                      )}
                    </div>

                    <Link
                      to="/my-profile"
                      className="flex items-center gap-3 px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 transition-colors"
                      onClick={() => setIsProfileDropdownOpen(false)}
                    >
                      <User className="w-4 h-4" />
                      My Profile
                    </Link>
                    <Link
                      to="/my-subscription"
                      className="flex items-center gap-3 px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 transition-colors"
                      onClick={() => setIsProfileDropdownOpen(false)}
                    >
                      <CreditCard className="w-4 h-4" />
                      My Subscription
                    </Link>

                    {profile?.role === 'admin' && (
                      <>
                        <Link
                          to="/admin-settings"
                          className="flex items-center gap-3 px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 transition-colors"
                          onClick={() => setIsProfileDropdownOpen(false)}
                        >
                          <Settings className="w-4 h-4" />
                          Settings
                        </Link>
                        <div className="border-t border-gray-200 my-1"></div>
                        <div className="px-4 py-2 text-xs font-semibold text-gray-500 uppercase">
                          Admin Panel
                        </div>
                        {adminLinks?.map((link) => (
                          <button
                            key={link?.path}
                            onClick={() => {
                              setIsProfileDropdownOpen(false);
                              handleAdminLinkClick(link?.path);
                            }}
                            className="flex items-center w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                          >
                            <Settings className="w-4 h-4 mr-2" />
                            {link?.label}
                          </button>
                        ))}
                      </>
                    )}

                    <div className="border-t border-gray-200 my-1"></div>
                    <button
                      onClick={handleSignOut}
                      className="flex items-center w-full px-4 py-2 text-sm text-red-600 hover:bg-gray-100"
                    >
                      <LogOut className="w-4 h-4 mr-2" />
                      Sign Out
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <Link
                to="/login"
                className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700"
              >
                Sign In
              </Link>
            )}

            {/* Mobile menu button */}
            <button
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              className="md:hidden p-2 rounded-md text-gray-700 hover:text-blue-600 hover:bg-gray-100"
            >
              {isMobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>

        {/* Mobile Navigation */}
        {isMobileMenuOpen && (
          <div className="md:hidden py-4 border-t border-gray-200">
            <div className="flex flex-col space-y-2">
              {navLinks?.map((link) => {
                if (!link?.public && !user) return null;
                return (
                  <Link
                    key={link?.path}
                    to={link?.path}
                    onClick={() => setIsMobileMenuOpen(false)}
                    className={`px-3 py-2 rounded-md text-sm font-medium ${
                      isActive(link?.path)
                        ? 'bg-blue-50 text-blue-600' :'text-gray-700 hover:bg-gray-100'
                    }`}
                  >
                    {link?.label}
                  </Link>
                );
              })}

              {user && profile?.role === 'admin' && (
                <>
                  <div className="px-3 py-2 text-xs font-semibold text-gray-500 uppercase">
                    Admin Panel
                  </div>
                  {adminLinks?.map((link) => (
                    <Link
                      key={link?.path}
                      to={link?.path}
                      onClick={() => setIsMobileMenuOpen(false)}
                      className="px-3 py-2 rounded-md text-sm font-medium text-gray-700 hover:bg-gray-100"
                    >
                      {link?.label}
                    </Link>
                  ))}
                </>
              )}
            </div>
          </div>
        )}
      </div>
    </header>
  );
};

export default Header;