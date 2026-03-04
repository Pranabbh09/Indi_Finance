import StockSearch from './StockSearch';
import UserMenu from './UserMenu';
import { useAuth } from '../context/AuthContext';
import { Link, useLocation } from 'react-router-dom';

export default function Navbar() {
  const { user } = useAuth();
  const location = useLocation();
  const onNews = location.pathname === '/news';

  return (
    <nav className="bg-[#0f0f1a] border-b border-[#2a2a3e] px-4 py-3">
      <div className="max-w-7xl mx-auto flex items-center justify-between gap-4">
        <Link to="/" className="text-white font-bold text-lg shrink-0">
          StockView
        </Link>

        {user && (
          <div className="flex-1 flex justify-center max-w-md">
            <StockSearch />
          </div>
        )}

        <div className="shrink-0 flex items-center gap-3">
          {user && (
            <Link
              to="/news"
              title="Market News"
              className={`flex items-center gap-1.5 text-sm px-3 py-1.5 rounded transition-colors ${
                onNews
                  ? 'bg-[#2962FF] text-white'
                  : 'text-gray-400 hover:text-white hover:bg-[#1a1a2e]'
              }`}
            >
              <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M19 20H5a2 2 0 01-2-2V6a2 2 0 012-2h10l6 6v8a2 2 0 01-2 2z" />
                <path strokeLinecap="round" strokeLinejoin="round" d="M13 4v6h6M9 12h6M9 16h6" />
              </svg>
              News
            </Link>
          )}
          <UserMenu />
        </div>
      </div>
    </nav>
  );
}
