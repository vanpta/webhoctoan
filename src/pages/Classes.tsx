import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { mockStudents } from '../data/mockData';
import { Trophy, Medal, Star, Flame, Edit2, Trash2, X, PlusCircle } from 'lucide-react';

type Student = {
  id: number;
  name: string;
  score: number;
  rank: number;
  badges: string[];
};

export default function Students() {
  const [students, setStudents] = useState<Student[]>(mockStudents);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [deleteConfirmId, setDeleteConfirmId] = useState<number | null>(null);

  const [formData, setFormData] = useState({
    name: '',
    score: 0,
    badges: ''
  });

  // Helper to recalculate ranks based on score
  const recalculateRanks = (list: Student[]) => {
    return [...list]
      .sort((a, b) => b.score - a.score)
      .map((s, index) => ({ ...s, rank: index + 1 }));
  };

  const handleOpenModal = (student?: Student) => {
    if (student) {
      setEditingId(student.id);
      setFormData({
        name: student.name,
        score: student.score,
        badges: student.badges.join(', ')
      });
    } else {
      setEditingId(null);
      setFormData({
        name: '',
        score: 0,
        badges: ''
      });
    }
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setEditingId(null);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    const badgeArray = formData.badges.split(',').map(b => b.trim()).filter(b => b);
    let newList;
    
    if (editingId) {
      newList = students.map(s => 
        s.id === editingId 
          ? { ...s, name: formData.name, score: Number(formData.score), badges: badgeArray } 
          : s
      );
    } else {
      const newId = students.length > 0 ? Math.max(...students.map(s => s.id)) + 1 : 1;
      newList = [...students, { 
        id: newId, 
        name: formData.name, 
        score: Number(formData.score), 
        badges: badgeArray, 
        rank: 0 
      }];
    }
    
    setStudents(recalculateRanks(newList));
    handleCloseModal();
  };

  const handleDelete = (id: number) => {
    const newList = students.filter(s => s.id !== id);
    setStudents(recalculateRanks(newList));
    setDeleteConfirmId(null);
  };

  const topStudents = students.slice(0, 3);

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-8"
    >
      <div className="flex justify-between items-end">
        <div>
          <h1 className="text-4xl font-extrabold text-slate-800 tracking-tight">Quản lí Học sinh 🎓</h1>
          <p className="text-slate-500 mt-2 text-lg font-medium">Theo dõi tiến độ và thành tích của lớp</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Leaderboard Top 3 */}
        <div className="lg:col-span-1 space-y-6">
          <div className="bg-gradient-to-br from-amber-400 to-orange-500 rounded-3xl p-8 text-white shadow-xl shadow-orange-200">
            <h2 className="text-2xl font-black flex items-center gap-3 mb-6">
              <Trophy className="w-8 h-8" /> Bảng vàng
            </h2>
            <div className="space-y-4">
              {topStudents.map((student, idx) => (
                <div key={student.id} className="bg-white/20 backdrop-blur-md rounded-2xl p-4 flex items-center gap-4 border border-white/30">
                  <div className="w-10 h-10 rounded-full bg-white text-orange-500 font-black flex items-center justify-center text-xl shadow-inner">
                    {idx + 1}
                  </div>
                  <div className="flex-1">
                    <p className="font-bold text-lg">{student.name}</p>
                    <p className="text-orange-100 font-medium">{student.score} điểm</p>
                  </div>
                  {idx === 0 && <Medal className="w-8 h-8 text-yellow-200 drop-shadow-md" />}
                </div>
              ))}
              {topStudents.length === 0 && (
                <p className="text-orange-100 font-medium italic">Chưa có học sinh nào.</p>
              )}
            </div>
          </div>
        </div>

        {/* Full List */}
        <div className="lg:col-span-2 bg-white rounded-3xl shadow-xl shadow-slate-200/50 border border-slate-100 overflow-hidden flex flex-col">
          <div className="p-6 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
            <h2 className="text-xl font-bold text-slate-800">Danh sách lớp ({students.length})</h2>
            <button 
              onClick={() => handleOpenModal()}
              className="flex items-center gap-2 px-4 py-2 bg-rose-100 text-rose-700 rounded-xl font-bold hover:bg-rose-200 transition-colors"
            >
              <PlusCircle className="w-5 h-5" /> Thêm học sinh
            </button>
          </div>
          
          <div className="divide-y divide-slate-100 flex-1 overflow-y-auto max-h-[600px]">
            <AnimatePresence>
              {students.map((student) => (
                <motion.div
                  key={student.id}
                  layout
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 20 }}
                  whileHover={{ backgroundColor: '#f8fafc' }}
                  className="p-6 flex items-center gap-6 transition-colors group relative"
                >
                  {/* Delete Confirmation Overlay */}
                  <AnimatePresence>
                    {deleteConfirmId === student.id && (
                      <motion.div 
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="absolute inset-0 bg-white/95 backdrop-blur-sm z-20 flex items-center justify-between px-6"
                      >
                        <p className="text-slate-800 font-bold">Xóa học sinh <span className="text-rose-600">{student.name}</span>?</p>
                        <div className="flex gap-3">
                          <button 
                            onClick={() => setDeleteConfirmId(null)} 
                            className="px-4 py-2 bg-slate-100 text-slate-700 rounded-xl font-bold hover:bg-slate-200 transition-colors"
                          >
                            Hủy
                          </button>
                          <button 
                            onClick={() => handleDelete(student.id)} 
                            className="px-4 py-2 bg-rose-500 text-white rounded-xl font-bold hover:bg-rose-600 transition-colors shadow-lg shadow-rose-200"
                          >
                            Xóa
                          </button>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>

                  <img
                    src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${student.name}`}
                    alt={student.name}
                    className="w-14 h-14 rounded-full bg-rose-50 border-2 border-rose-100"
                  />
                  <div className="flex-1">
                    <h3 className="text-lg font-bold text-slate-800">{student.name}</h3>
                    <div className="flex gap-2 mt-1">
                      {student.badges.map((badge, i) => (
                        <span key={i} className="text-lg" title="Huy hiệu">{badge}</span>
                      ))}
                      {student.badges.length === 0 && <span className="text-sm text-slate-400 italic">Chưa có huy hiệu</span>}
                    </div>
                  </div>
                  
                  {/* Action Buttons */}
                  <div className="flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button 
                      onClick={() => handleOpenModal(student)}
                      className="p-2 bg-rose-50 text-rose-600 rounded-xl hover:bg-rose-100 transition-colors"
                      title="Sửa"
                    >
                      <Edit2 className="w-4 h-4" />
                    </button>
                    <button 
                      onClick={() => setDeleteConfirmId(student.id)}
                      className="p-2 bg-rose-50 text-rose-600 rounded-xl hover:bg-rose-100 transition-colors"
                      title="Xóa"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>

                  <div className="text-right ml-4">
                    <p className="text-2xl font-black text-rose-600">{student.score}</p>
                    <p className="text-sm font-bold text-slate-400 uppercase tracking-wider">Điểm</p>
                  </div>
                  <div className="w-16 text-center ml-4">
                    <p className="text-xl font-bold text-slate-700">#{student.rank}</p>
                    <p className="text-sm font-bold text-slate-400 uppercase tracking-wider">Hạng</p>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
            {students.length === 0 && (
              <div className="p-12 text-center text-slate-500 font-medium">
                Chưa có học sinh nào trong danh sách.
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Modal */}
      <AnimatePresence>
        {isModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center px-4">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={handleCloseModal}
              className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="bg-white rounded-3xl shadow-2xl w-full max-w-lg relative z-10 overflow-hidden"
            >
              <div className="p-6 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
                <h2 className="text-2xl font-bold text-slate-800">
                  {editingId ? 'Sửa thông tin học sinh' : 'Thêm học sinh mới'}
                </h2>
                <button 
                  onClick={handleCloseModal}
                  className="p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-xl transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <form onSubmit={handleSave} className="p-6 space-y-6">
                <div>
                  <label className="block text-sm font-bold text-slate-700 mb-2">Họ và tên</label>
                  <input 
                    type="text" 
                    required
                    value={formData.name}
                    onChange={e => setFormData({...formData, name: e.target.value})}
                    className="w-full px-4 py-3 rounded-xl border-2 border-slate-200 focus:border-rose-500 focus:ring-0 transition-colors font-medium"
                    placeholder="Nhập tên học sinh..."
                  />
                </div>

                <div>
                  <label className="block text-sm font-bold text-slate-700 mb-2">Điểm số</label>
                  <input 
                    type="number" 
                    required
                    min="0"
                    value={formData.score}
                    onChange={e => setFormData({...formData, score: Number(e.target.value)})}
                    className="w-full px-4 py-3 rounded-xl border-2 border-slate-200 focus:border-rose-500 focus:ring-0 transition-colors font-medium text-slate-700"
                  />
                </div>

                <div>
                  <label className="block text-sm font-bold text-slate-700 mb-2">Huy hiệu (phân cách bằng dấu phẩy)</label>
                  <input 
                    type="text" 
                    value={formData.badges}
                    onChange={e => setFormData({...formData, badges: e.target.value})}
                    className="w-full px-4 py-3 rounded-xl border-2 border-slate-200 focus:border-rose-500 focus:ring-0 transition-colors font-medium text-slate-700"
                    placeholder="Ví dụ: 🏆, ⭐, 🔥"
                  />
                </div>

                <div className="pt-4 flex gap-3">
                  <button 
                    type="button"
                    onClick={handleCloseModal}
                    className="flex-1 px-6 py-3 bg-slate-100 text-slate-700 rounded-xl font-bold hover:bg-slate-200 transition-colors"
                  >
                    Hủy
                  </button>
                  <button 
                    type="submit"
                    className="flex-1 px-6 py-3 bg-rose-600 text-white rounded-xl font-bold hover:bg-rose-700 transition-colors shadow-lg shadow-rose-200"
                  >
                    {editingId ? 'Lưu thay đổi' : 'Thêm học sinh'}
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
