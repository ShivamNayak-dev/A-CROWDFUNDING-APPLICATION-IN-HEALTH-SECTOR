import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Search, ChevronDown, Heart, LogOut, User } from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import { connectWallet } from "../blockchain/blockchain";

const Navbar = () => {
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [walletAddress, setWalletAddress] = useState<string | null>(null);

  const navigate = useNavigate();
  const { isAuthenticated, user, logout } = useAuth();

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/browse?search=${encodeURIComponent(searchQuery.trim())}`);
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const handleConnectWallet = async () => {
    try {
      const address = await connectWallet();
      setWalletAddress(address);
      console.log("Connected wallet:", address);
    } catch (error) {
      console.error(error);
    }
  };

  return (
    <nav className="fixed top-0 left-0 right-0 bg-white shadow-md z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

        <div className="flex justify-between items-center h-16">

          {/* Logo */}
          <Link to="/" className="flex items-center space-x-2">
            <Heart className="h-7 w-7 text-[#0077B6]" />
            <span className="text-lg font-semibold text-[#333333]">MediGoal</span>
          </Link>

          {/* Search */}
          <div className="flex-1 max-w-md mx-6">
            <form onSubmit={handleSearch} className="relative">
              <input
                type="text"
                placeholder="Search fundraisers..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full px-4 py-1.5 pl-10 pr-4 text-sm border border-gray-300 rounded-full focus:outline-none focus:ring-2 focus:ring-[#0077B6]"
              />
              <Search className="absolute left-3 top-2 h-4 w-4 text-gray-400" />
            </form>
          </div>

          {/* Navigation */}
          <div className="flex items-center space-x-4 text-sm">

            <Link to="/browse" className="text-[#333333] hover:text-[#0077B6]">
              Browse Fundraisers
            </Link>

            <div className="relative">
              <button
                onClick={() => setIsDropdownOpen(!isDropdownOpen)}
                className="flex items-center space-x-1 text-[#333333] hover:text-[#0077B6]"
              >
                <span>Fundraise For</span>
                <ChevronDown className="h-3 w-3" />
              </button>

              {isDropdownOpen && (
                <div className="absolute top-full right-0 mt-2 w-40 bg-white border rounded-lg shadow-lg py-2 text-sm">
                  <Link to="/start-fundraiser" className="block px-4 py-2 hover:bg-gray-50">Medical</Link>
                  <Link to="/start-fundraiser" className="block px-4 py-2 hover:bg-gray-50">Education</Link>
                  <Link to="/start-fundraiser" className="block px-4 py-2 hover:bg-gray-50">Others</Link>
                </div>
              )}
            </div>

            <Link to="/how-it-works" className="text-[#333333] hover:text-[#0077B6]">
              How It Works
            </Link>

            <Link
              to="/start-fundraiser"
              className="px-3 py-1.5 border border-[#00BFA5] text-[#00BFA5] rounded-full hover:bg-[#00BFA5] hover:text-white transition text-sm"
            >
              Start a Fundraiser
            </Link>

            {/* Wallet */}
            {walletAddress ? (
              <span className="text-xs text-green-600 font-medium bg-green-50 px-2 py-1 rounded">
                {walletAddress.slice(0,6)}...{walletAddress.slice(-4)}
              </span>
            ) : (
              <button
                onClick={handleConnectWallet}
                className="px-3 py-1.5 text-xs bg-[#0077B6] text-white rounded-md hover:bg-[#005f8c]"
              >
                Connect Wallet
              </button>
            )}

            {/* Auth */}
            {isAuthenticated && user ? (
              <div className="flex items-center space-x-2">
                <div className="flex items-center space-x-1 text-[#333333]">
                  <User className="h-4 w-4 text-[#0077B6]" />
                  <span className="text-xs">{user.name}</span>

                  {user.role === 'ADMIN' && (
                    <span className="text-[10px] bg-[#0077B6] text-white px-1.5 py-0.5 rounded-full">
                      Admin
                    </span>
                  )}
                </div>

                {user.role === 'ADMIN' && (
                  <Link to="/admin" className="text-xs text-[#0077B6] hover:underline">
                    Panel
                  </Link>
                )}

                <button
                  onClick={handleLogout}
                  className="flex items-center space-x-1 text-xs text-red-500 hover:text-red-700"
                >
                  <LogOut className="h-3 w-3" />
                  <span>Logout</span>
                </button>
              </div>
            ) : (
              <div className="flex items-center space-x-2 text-xs">
                <Link to="/login" className="text-[#0077B6] hover:underline">Login</Link>
                <span>|</span>
                <Link to="/signup" className="text-[#0077B6] hover:underline">Sign Up</Link>
                <span>|</span>
                <Link to="/admin-login" className="text-[#0077B6] hover:underline">Admin</Link>
              </div>
            )}

          </div>

        </div>
      </div>
    </nav>
  );
};

export default Navbar;