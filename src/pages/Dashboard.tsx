import React from 'react';
import { motion } from 'motion/react';
import { 
  GraduationCap, 
  UserCheck, 
  ShieldCheck, 
  HeartHandshake, 
  FileText, 
  BookOpen, 
  ClipboardList, 
  Flame, 
  TrendingDown, 
  UserPlus,
  Activity,
  Clock
} from 'lucide-react';

const STATS_ACCOUNTS = [
  { label: 'Học sinh', value: '1,250', icon: GraduationCap, color: 'text-blue-600', bg: 'bg-blue-100', border: 'border-blue-200' },
  { label: 'Giáo viên', value: '45', icon: UserCheck, color: 'text-emerald-600', bg: 'bg-emerald-100', border: 'border-emerald-200' },
  { label: 'Phụ huynh', value: '850', icon: HeartHandshake, color: 'text-purple-600', bg: 'bg-purple-100', border: 'border-purple-200' },
  { label: 'Admin', value: '3', icon: ShieldCheck, color: 'text-rose-600', bg: 'bg-rose-100', border: 'border-rose-200' },
];

const STATS_CONTENT = [
  { label: 'Đề kiểm tra', value: '120', icon: FileText, color: 'text-orange-600', bg: 'bg-orange-100', border: 'border-orange-200' },
  { label: 'Bài giảng', value: '350', icon: BookOpen, color: 'text-rose-600', bg: 'bg-rose-100', border: 'border-rose-200' },
  { label: 'Bài tập', value: '480', icon: ClipboardList, color: 'text-teal-600', bg: 'bg-teal-100', border: 'border-teal-200' },
];

const NEW_MEMBERS = [
  { id: 1, name: 'Nguyễn Văn An', role: 'Học sinh', time: '2 giờ trước', avatar: 'https://picsum.photos/seed/1/40/40' },
  { id: 2, name: 'Trần Thị Bích', role: 'Giáo viên', time: '5 giờ trước', avatar: 'https://picsum.photos/seed/2/40/40' },
  { id: 3, name: 'Lê Văn Cường', role: 'Phụ huynh', time: '1 ngày trước', avatar: 'https://picsum.photos/seed/3/40/40' },
  { id: 4, name: 'Phạm Thị Dung', role: 'Học sinh', time: '1 ngày trước', avatar: 'https://picsum.photos/seed/4/40/40' },
  { id: 5, name: 'Hoàng Văn Em', role: 'Học sinh', time: '2 ngày trước', avatar: 'https://picsum.photos/seed/5/40/40' },
];

export default function Dashboard() {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-8 pb-12"
    >
      <div className="flex justify-between items-end">
        <div>
          <h1 className="text-4xl font-extrabold text-slate-800 tracking-tight">Bảng điều khiển 🏠</h1>
          <p className="text-slate-500 mt-2 text-lg font-medium">Tổng quan số liệu thống kê hệ thống</p>
        </div>
      </div>

      {/* Thống kê Tài khoản */}
      <div>
        <h2 className="text-xl font-bold text-slate-800 mb-4 flex items-center gap-2">
          <UserCheck className="w-6 h-6 text-rose-600" /> Thống kê Tài khoản
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {STATS_ACCOUNTS.map((stat, idx) => (
            <motion.div
              key={stat.label}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.1 }}
              className={`bg-white p-6 rounded-3xl shadow-sm border ${stat.border} flex items-center gap-4 hover:shadow-md transition-shadow`}
            >
              <div className={`w-14 h-14 rounded-2xl ${stat.bg} ${stat.color} flex items-center justify-center shrink-0`}>
                <stat.icon className="w-7 h-7" />
              </div>
              <div>
                <p className="text-slate-500 font-medium text-sm">{stat.label}</p>
                <p className="text-2xl font-black text-slate-800">{stat.value}</p>
              </div>
            </motion.div>
          ))}
        </div>
      </div>

      {/* Thống kê Nội dung học tập */}
      <div>
        <h2 className="text-xl font-bold text-slate-800 mb-4 flex items-center gap-2">
          <BookOpen className="w-6 h-6 text-rose-600" /> Nội dung Học tập
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {STATS_CONTENT.map((stat, idx) => (
            <motion.div
              key={stat.label}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 + idx * 0.1 }}
              className={`bg-white p-6 rounded-3xl shadow-sm border ${stat.border} flex items-center gap-4 hover:shadow-md transition-shadow`}
            >
              <div className={`w-14 h-14 rounded-2xl ${stat.bg} ${stat.color} flex items-center justify-center shrink-0`}>
                <stat.icon className="w-7 h-7" />
              </div>
              <div>
                <p className="text-slate-500 font-medium text-sm">{stat.label}</p>
                <p className="text-3xl font-black text-slate-800">{stat.value}</p>
              </div>
            </motion.div>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Tương tác học sinh */}
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.4 }}
          className="bg-white p-8 rounded-3xl shadow-sm border border-slate-100 flex flex-col"
        >
          <div className="flex items-center justify-between mb-8">
            <h2 className="text-xl font-bold text-slate-800 flex items-center gap-2">
              <Activity className="w-6 h-6 text-rose-600" /> Mức độ Tích cực của Học sinh
            </h2>
          </div>
          
          <div className="flex-1 flex flex-col justify-center space-y-8">
            {/* Học sinh tích cực */}
            <div>
              <div className="flex justify-between items-end mb-2">
                <div className="flex items-center gap-2">
                  <div className="w-10 h-10 rounded-xl bg-emerald-100 text-emerald-600 flex items-center justify-center">
                    <Flame className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="font-bold text-slate-700">Học sinh Tích cực</p>
                    <p className="text-sm text-slate-500">Thường xuyên làm bài, tương tác</p>
                  </div>
                </div>
                <span className="text-2xl font-black text-emerald-600">85%</span>
              </div>
              <div className="h-4 bg-slate-100 rounded-full overflow-hidden">
                <motion.div 
                  initial={{ width: 0 }}
                  animate={{ width: '85%' }}
                  transition={{ duration: 1, delay: 0.5 }}
                  className="h-full bg-gradient-to-r from-emerald-400 to-emerald-500 rounded-full"
                />
              </div>
            </div>

            {/* Học sinh chưa tích cực */}
            <div>
              <div className="flex justify-between items-end mb-2">
                <div className="flex items-center gap-2">
                  <div className="w-10 h-10 rounded-xl bg-rose-100 text-rose-600 flex items-center justify-center">
                    <TrendingDown className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="font-bold text-slate-700">Học sinh Chưa tích cực</p>
                    <p className="text-sm text-slate-500">Ít tương tác, trễ hạn bài tập</p>
                  </div>
                </div>
                <span className="text-2xl font-black text-rose-600">15%</span>
              </div>
              <div className="h-4 bg-slate-100 rounded-full overflow-hidden">
                <motion.div 
                  initial={{ width: 0 }}
                  animate={{ width: '15%' }}
                  transition={{ duration: 1, delay: 0.5 }}
                  className="h-full bg-gradient-to-r from-rose-400 to-rose-500 rounded-full"
                />
              </div>
            </div>
          </div>
        </motion.div>

        {/* Thành viên mới */}
        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.5 }}
          className="bg-white p-8 rounded-3xl shadow-sm border border-slate-100"
        >
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-bold text-slate-800 flex items-center gap-2">
              <UserPlus className="w-6 h-6 text-rose-600" /> Thành viên mới tham gia
            </h2>
            <button className="text-sm font-bold text-rose-700 hover:text-rose-800">Xem tất cả</button>
          </div>
          
          <div className="space-y-4">
            {NEW_MEMBERS.map((member) => (
              <div key={member.id} className="flex items-center justify-between p-4 rounded-2xl hover:bg-slate-50 transition-colors border border-transparent hover:border-slate-100">
                <div className="flex items-center gap-4">
                  <img 
                    src={member.avatar} 
                    alt={member.name} 
                    className="w-12 h-12 rounded-full border-2 border-white shadow-sm"
                    referrerPolicy="no-referrer"
                  />
                  <div>
                    <p className="font-bold text-slate-800">{member.name}</p>
                    <div className="flex items-center gap-2 mt-1">
                      <span className={`text-xs font-bold px-2 py-0.5 rounded-full ${
                        member.role === 'Học sinh' ? 'bg-blue-100 text-blue-700' :
                        member.role === 'Giáo viên' ? 'bg-emerald-100 text-emerald-700' :
                        'bg-purple-100 text-purple-700'
                      }`}>
                        {member.role}
                      </span>
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-1 text-slate-400 text-sm font-medium">
                  <Clock className="w-4 h-4" /> {member.time}
                </div>
              </div>
            ))}
          </div>
        </motion.div>
      </div>
    </motion.div>
  );
}
