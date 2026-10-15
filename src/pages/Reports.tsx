import React from 'react';
import { motion } from 'motion/react';
import { BarChart3 } from 'lucide-react';

export default function Reports() {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-6"
    >
      <div className="flex justify-between items-end">
        <div>
          <h1 className="text-4xl font-extrabold text-slate-800 tracking-tight">Báo cáo & Thống kê 📈</h1>
          <p className="text-slate-500 mt-2 text-lg font-medium">Phân tích dữ liệu học tập và hiệu suất</p>
        </div>
      </div>
      <div className="bg-white p-8 rounded-[2rem] shadow-xl shadow-slate-200/50 border border-slate-100 flex flex-col items-center justify-center min-h-[400px] text-center">
        <div className="w-24 h-24 bg-blue-50 text-blue-600 rounded-full flex items-center justify-center mb-6">
          <BarChart3 className="w-12 h-12" />
        </div>
        <h2 className="text-2xl font-bold text-slate-800 mb-2">Thống kê chi tiết</h2>
        <p className="text-slate-500 max-w-md">Xem các biểu đồ phân tích về tiến độ học tập, tỷ lệ hoàn thành bài tập và kết quả kiểm tra.</p>
      </div>
    </motion.div>
  );
}
