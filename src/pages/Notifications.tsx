import React from 'react';
import { motion } from 'motion/react';
import { Bell } from 'lucide-react';

export default function Notifications() {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-6"
    >
      <div className="flex justify-between items-end">
        <div>
          <h1 className="text-4xl font-extrabold text-slate-800 tracking-tight">Quản lý Thông báo 🔔</h1>
          <p className="text-slate-500 mt-2 text-lg font-medium">Tạo và gửi thông báo cho học sinh, phụ huynh</p>
        </div>
      </div>
      <div className="bg-white p-8 rounded-[2rem] shadow-xl shadow-slate-200/50 border border-slate-100 flex flex-col items-center justify-center min-h-[400px] text-center">
        <div className="w-24 h-24 bg-rose-50 text-rose-600 rounded-full flex items-center justify-center mb-6">
          <Bell className="w-12 h-12" />
        </div>
        <h2 className="text-2xl font-bold text-slate-800 mb-2">Chưa có thông báo nào</h2>
        <p className="text-slate-500 max-w-md">Bạn có thể tạo thông báo mới để gửi đến các lớp học hoặc học sinh cụ thể.</p>
      </div>
    </motion.div>
  );
}
