import { Link, useLocation } from 'react-router-dom';
import { Home, Users, UserCog, BookOpen, Clock, ClipboardList, FileText, Gamepad2, Bell, BarChart2, BarChart3 } from 'lucide-react';
import { motion } from 'motion/react';

const navItems = [
  { name: 'Bảng điều khiển', path: '/', icon: Home },
  { name: 'Quản lý Lớp học', path: '/classes', icon: Users },
  { name: 'Quản lý Tài khoản', path: '/accounts', icon: UserCog },
  { name: 'Quản lý Bài giảng', path: '/lectures', icon: BookOpen },
  { name: 'Quản lý Đề kiểm tra', path: '/exams', icon: Clock },
  { name: 'Ngân hàng Câu hỏi', path: '/question-bank', icon: ClipboardList },
  { name: 'Quản lý Bài tập', path: '/assignments', icon: FileText },
  { name: 'Quản lý Trò chơi', path: '/game', icon: Gamepad2 },
  { name: 'Quản lý Thông báo', path: '/notifications', icon: Bell },
  { name: 'Sổ điểm', path: '/grades', icon: BarChart2 },
  { name: 'Báo cáo & Thống kê', path: '/reports', icon: BarChart3 },
];

export default function Sidebar() {
  const location = useLocation();

  return (
    <aside className="w-64 bg-rose-950 shadow-xl flex flex-col h-screen sticky top-0 border-r border-rose-900/50">
      <div className="p-6 flex items-center gap-3 border-b border-rose-900/50">
        <div className="w-10 h-10 shrink-0 bg-gradient-to-br from-rose-500 to-red-600 rounded-xl flex items-center justify-center text-white font-bold text-xl shadow-lg shadow-rose-900/50">
          V
        </div>
        <h1 className="text-lg font-extrabold bg-clip-text text-transparent bg-gradient-to-r from-rose-200 to-red-200 leading-tight">
          Học Toán cùng cô Ánh Vân
        </h1>
      </div>
      <nav className="flex-1 p-4 space-y-2 overflow-y-auto">
        {navItems.map((item) => {
          const isActive = location.pathname === item.path;
          return (
            <Link key={item.name} to={item.path}>
              <motion.div
                whileHover={{ scale: 1.02, x: 5 }}
                whileTap={{ scale: 0.98 }}
                className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-300 ${
                  isActive
                    ? 'bg-rose-800 text-white shadow-md shadow-rose-900/50'
                    : 'text-rose-200/70 hover:bg-rose-900/50 hover:text-rose-100'
                }`}
              >
                <item.icon className={`w-5 h-5 ${isActive ? 'text-white' : 'text-rose-300/70 group-hover:text-rose-100'}`} />
                <span className="font-semibold text-sm">{item.name}</span>
              </motion.div>
            </Link>
          );
        })}
      </nav>
      <div className="p-6 border-t border-rose-900/50">
        <div className="flex items-center gap-3">
          <img src="https://picsum.photos/seed/avatar/40/40" alt="User" className="w-10 h-10 rounded-full border-2 border-rose-800" referrerPolicy="no-referrer" />
          <div>
            <p className="text-sm font-bold text-white">Giáo viên</p>
            <p className="text-xs text-rose-300/70">Admin</p>
          </div>
        </div>
      </div>
    </aside>
  );
}
