import React from 'react';
import { motion } from 'motion/react';
import { ArrowLeft, Folder, Sparkles } from 'lucide-react';

export const SCHOOL_LEVELS = [
  { id: 'tieuhoc', name: 'Tiểu học', classes: ['Lớp 1', 'Lớp 2', 'Lớp 3', 'Lớp 4', 'Lớp 5'], color: 'from-pink-400 via-rose-400 to-red-500', icon: '🎒', shadow: 'shadow-pink-300/50' },
  { id: 'thcs', name: 'Trung học Cơ sở', classes: ['Lớp 6', 'Lớp 7', 'Lớp 8', 'Lớp 9'], color: 'from-emerald-400 via-teal-400 to-cyan-500', icon: '🏫', shadow: 'shadow-emerald-300/50' },
  { id: 'thpt', name: 'Trung học Phổ thông', classes: ['Lớp 10', 'Lớp 11', 'Lớp 12'], color: 'from-rose-400 via-blue-500 to-cyan-500', icon: '🎓', shadow: 'shadow-blue-300/50' }
];

export function FolderNavigation({ 
  title, 
  subtitle, 
  selectedSchool, 
  setSelectedSchool, 
  selectedClass, 
  setSelectedClass, 
  children 
}: any) {
  if (selectedClass) {
    return (
      <div className="space-y-6">
        <div className="flex items-center gap-4 bg-white p-4 rounded-2xl shadow-sm border border-slate-100">
          <button 
            onClick={() => setSelectedClass(null)}
            className="p-2 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-xl transition-colors"
          >
            <ArrowLeft className="w-6 h-6" />
          </button>
          <div className="flex items-center gap-2 text-lg font-bold text-slate-700">
            <span className="cursor-pointer hover:text-rose-700 transition-colors" onClick={() => { setSelectedSchool(null); setSelectedClass(null); }}>{title}</span>
            <span className="text-slate-300">/</span>
            <span className="cursor-pointer hover:text-rose-700 transition-colors" onClick={() => setSelectedClass(null)}>{selectedSchool.name}</span>
            <span className="text-slate-300">/</span>
            <span className="text-rose-700 bg-rose-50 px-3 py-1 rounded-lg">{selectedClass}</span>
          </div>
        </div>
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          {children}
        </motion.div>
      </div>
    );
  }

  if (selectedSchool) {
    return (
      <div className="space-y-8">
        <div className="flex items-center gap-4 bg-white p-4 rounded-2xl shadow-sm border border-slate-100">
          <button 
            onClick={() => setSelectedSchool(null)}
            className="p-2 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-xl transition-colors"
          >
            <ArrowLeft className="w-6 h-6" />
          </button>
          <div className="flex items-center gap-2 text-lg font-bold text-slate-700">
            <span className="cursor-pointer hover:text-rose-700 transition-colors" onClick={() => setSelectedSchool(null)}>{title}</span>
            <span className="text-slate-300">/</span>
            <span className="text-rose-700 bg-rose-50 px-3 py-1 rounded-lg">{selectedSchool.name}</span>
          </div>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
          {selectedSchool.classes.map((cls: string, idx: number) => (
            <motion.div
              key={cls}
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: idx * 0.05 }}
              whileHover={{ y: -8, scale: 1.03 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => setSelectedClass(cls)}
              className={`bg-gradient-to-br ${selectedSchool.color} p-6 rounded-3xl shadow-xl ${selectedSchool.shadow} cursor-pointer text-white relative overflow-hidden group`}
            >
              <div className="absolute -right-4 -bottom-4 opacity-20 group-hover:scale-125 group-hover:-rotate-12 transition-transform duration-500">
                <Folder className="w-32 h-32" />
              </div>
              <div className="absolute top-4 right-4 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                <Sparkles className="w-6 h-6 text-yellow-200" />
              </div>
              <h3 className="text-3xl font-black mb-2 relative z-10 drop-shadow-md">{cls}</h3>
              <p className="text-white/90 font-medium relative z-10 flex items-center gap-2">
                Mở thư mục <ArrowLeft className="w-4 h-4 rotate-180" />
              </p>
            </motion.div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div className="bg-white p-8 rounded-[2rem] shadow-sm border border-slate-100 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-64 h-64 bg-gradient-to-br from-rose-50 to-red-50 rounded-full blur-3xl -z-10 translate-x-1/2 -translate-y-1/2" />
        <h1 className="text-4xl font-extrabold text-slate-800 tracking-tight flex items-center gap-3">
          {title} <Sparkles className="w-8 h-8 text-amber-400" />
        </h1>
        <p className="text-slate-500 mt-2 text-lg font-medium">{subtitle}</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        {SCHOOL_LEVELS.map((school, idx) => (
          <motion.div
            key={school.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: idx * 0.1 }}
            whileHover={{ y: -12, scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => setSelectedSchool(school)}
            className={`bg-gradient-to-br ${school.color} p-8 rounded-[2.5rem] shadow-2xl ${school.shadow} cursor-pointer text-white relative overflow-hidden group min-h-[240px] flex flex-col justify-end border-4 border-white/20`}
          >
            <div className="absolute top-8 right-8 text-7xl group-hover:scale-125 group-hover:rotate-12 transition-transform duration-500 drop-shadow-2xl">
              {school.icon}
            </div>
            <div className="absolute -left-12 -bottom-12 opacity-20 group-hover:scale-110 group-hover:rotate-12 transition-transform duration-700">
              <Folder className="w-64 h-64" />
            </div>
            <h3 className="text-4xl font-black mb-3 relative z-10 drop-shadow-lg">{school.name}</h3>
            <div className="relative z-10 flex items-center gap-3">
              <span className="bg-white/20 px-4 py-2 rounded-xl font-bold backdrop-blur-sm">
                {school.classes.length} Lớp học
              </span>
              <span className="opacity-0 group-hover:opacity-100 transition-opacity duration-300 bg-white text-slate-800 px-4 py-2 rounded-xl font-bold shadow-lg">
                Khám phá ngay!
              </span>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
