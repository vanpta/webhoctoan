import React from 'react';
import { motion } from 'motion/react';
import { BarChart2 } from 'lucide-react';

export default function Grades() {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-6"
    >
      <div className="flex justify-between items-end">
        <div>
          <h1 className="text-4xl font-extrabold text-slate-800 tracking-tight">Sổ điểm 📊</h1>
          <p className="text-slate-500 mt-2 text-lg font-medium">Theo dõi và quản lý điểm số của học sinh</p>
        </div>
      </div>
      <div className="bg-white p-8 rounded-[2rem] shadow-xl shadow-slate-200/50 border border-slate-100 flex flex-col items-center justify-center min-h-[400px] text-center">
        <div className="w-24 h-24 bg-emerald-50 text-emerald-600 rounded-full flex items-center justify-center mb-6">
          <BarChart2 className="w-12 h-12" />
        </div>
        <h2 className="text-2xl font-bold text-slate-800 mb-2">Quản lý điểm số</h2>
        <p className="text-slate-500 max-w-md">Xem điểm chi tiết của từng học sinh, lớp học và xuất báo cáo điểm.</p>
      </div>
    </motion.div>
  );
}
