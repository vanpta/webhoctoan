import { useState } from 'react';
import { Bell, Search, User, LogOut } from 'lucide-react';
import LoginModal from './LoginModal';

export default function Navbar() {
  const [isLoginModalOpen, setIsLoginModalOpen] = useState(false);
  const [currentUser, setCurrentUser] = useState<string | null>(null);

  const handleLogin = (username: string) => {
    setCurrentUser(username);
  };

  const handleLogout = () => {
    setCurrentUser(null);
  };

  return (
    <>
      <header className="h-20 bg-white shadow-sm flex items-center justify-between px-8 sticky top-0 z-10">
        <div className="flex items-center bg-gray-50 px-4 py-2 rounded-2xl w-96 border border-gray-100 focus-within:border-rose-300 focus-within:ring-2 focus-within:ring-rose-100 transition-all">
          <Search className="w-5 h-5 text-gray-400" />
          <input
            type="text"
            placeholder="Tìm kiếm bài giảng, học sinh..."
            className="bg-transparent border-none outline-none ml-3 w-full text-gray-700 placeholder-gray-400 font-medium"
          />
        </div>
        <div className="flex items-center gap-6">
          <button className="relative p-2 text-gray-400 hover:text-rose-700 transition-colors rounded-full hover:bg-rose-50">
            <Bell className="w-6 h-6" />
            <span className="absolute top-1 right-1 w-2.5 h-2.5 bg-rose-500 rounded-full border-2 border-white"></span>
          </button>
          
          <div className="h-8 w-px bg-gray-200"></div>
          
          {currentUser ? (
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-rose-100 text-rose-700 flex items-center justify-center font-bold text-lg border-2 border-rose-200">
                  {currentUser.charAt(0).toUpperCase()}
                </div>
                <div className="hidden md:block">
                  <p className="text-sm font-bold text-slate-800">{currentUser}</p>
                  <p className="text-xs font-medium text-slate-500">Học sinh</p>
                </div>
              </div>
              <button 
                onClick={handleLogout}
                className="flex items-center gap-2 px-4 py-2 text-rose-600 hover:bg-rose-50 rounded-xl transition-colors font-bold"
                title="Đăng xuất"
              >
                <LogOut className="w-5 h-5" />
                <span className="hidden sm:inline">Đăng xuất</span>
              </button>
            </div>
          ) : (
            <button 
              onClick={() => setIsLoginModalOpen(true)}
              className="flex items-center gap-2 px-6 py-2.5 bg-rose-700 text-white rounded-xl font-bold hover:bg-rose-800 transition-colors shadow-md shadow-rose-200"
            >
              <User className="w-5 h-5" /> Đăng nhập
            </button>
          )}
        </div>
      </header>

      <LoginModal 
        isOpen={isLoginModalOpen} 
        onClose={() => setIsLoginModalOpen(false)} 
        onLogin={handleLogin}
      />
    </>
  );
}
