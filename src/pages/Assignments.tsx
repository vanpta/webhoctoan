import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { mockAssignments, mockStudents } from '../data/mockData';
import { CheckCircle2, Clock, Calendar, PlusCircle, Edit2, Trash2, X, Users, User } from 'lucide-react';
import { FolderNavigation } from '../components/FolderNavigation';

type Assignment = {
  id: number;
  title: string;
  dueDate: string;
  status: string;
  assignedTo: string[];
};

export default function Assignments() {
  const [selectedSchool, setSelectedSchool] = useState<any>(null);
  const [selectedClass, setSelectedClass] = useState<string | null>(null);
  const [assignments, setAssignments] = useState<Assignment[]>(mockAssignments);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [deleteConfirmId, setDeleteConfirmId] = useState<number | null>(null);
  
  const [formData, setFormData] = useState({
    title: '',
    dueDate: '',
    status: 'pending',
    assignedTo: ['all'] as string[]
  });

  const handleOpenModal = (assignment?: Assignment) => {
    if (assignment) {
      setEditingId(assignment.id);
      setFormData({
        title: assignment.title,
        dueDate: assignment.dueDate,
        status: assignment.status,
        assignedTo: [...assignment.assignedTo]
      });
    } else {
      setEditingId(null);
      setFormData({
        title: '',
        dueDate: new Date().toISOString().split('T')[0],
        status: 'pending',
        assignedTo: ['all']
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
    if (formData.assignedTo.length === 0) {
      return; // Prevent saving if no student is selected
    }
    if (editingId) {
      setAssignments(assignments.map(a => a.id === editingId ? { ...formData, id: editingId } : a));
    } else {
      const newId = assignments.length > 0 ? Math.max(...assignments.map(a => a.id)) + 1 : 1;
      setAssignments([...assignments, { ...formData, id: newId }]);
    }
    handleCloseModal();
  };

  const handleDelete = (id: number) => {
    setAssignments(assignments.filter(a => a.id !== id));
    setDeleteConfirmId(null);
  };

  return (
    <FolderNavigation
      title="Quản lí Bài tập 📝"
      subtitle="Giao bài và theo dõi tiến độ hoàn thành theo từng lớp"
      selectedSchool={selectedSchool}
      setSelectedSchool={setSelectedSchool}
      selectedClass={selectedClass}
      setSelectedClass={setSelectedClass}
    >
      <div className="space-y-8">
        <div className="flex justify-between items-end">
          <div>
            <h2 className="text-3xl font-extrabold text-slate-800 tracking-tight">Bài tập {selectedClass}</h2>
            <p className="text-slate-500 mt-2 font-medium">Danh sách bài tập của {selectedClass}</p>
          </div>
          <button 
            onClick={() => handleOpenModal()}
            className="flex items-center gap-2 px-6 py-3 bg-rose-700 text-white rounded-2xl font-bold hover:bg-rose-800 transition-colors shadow-lg shadow-rose-200"
          >
          <PlusCircle className="w-5 h-5" /> Tạo bài tập mới
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <AnimatePresence>
          {assignments.map((assignment) => (
            <motion.div
              key={assignment.id}
              layout
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              whileHover={{ y: -5 }}
              className="bg-white rounded-3xl p-6 shadow-xl shadow-slate-200/50 border border-slate-100 flex flex-col h-full relative group overflow-hidden"
            >
              {/* Delete Confirmation Overlay */}
              <AnimatePresence>
                {deleteConfirmId === assignment.id && (
                  <motion.div 
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="absolute inset-0 bg-white/95 backdrop-blur-sm z-20 flex flex-col items-center justify-center p-6 text-center"
                  >
                    <p className="text-slate-800 font-bold mb-4">Bạn có chắc chắn muốn xóa bài tập này?</p>
                    <div className="flex gap-3">
                      <button 
                        onClick={() => setDeleteConfirmId(null)} 
                        className="px-4 py-2 bg-slate-100 text-slate-700 rounded-xl font-bold hover:bg-slate-200 transition-colors"
                      >
                        Hủy
                      </button>
                      <button 
                        onClick={() => handleDelete(assignment.id)} 
                        className="px-4 py-2 bg-rose-500 text-white rounded-xl font-bold hover:bg-rose-600 transition-colors shadow-lg shadow-rose-200"
                      >
                        Xóa
                      </button>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Action Buttons */}
              <div className="absolute top-4 right-4 flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity z-10">
                <button 
                  onClick={() => handleOpenModal(assignment)}
                  className="p-2 bg-rose-50 text-rose-700 rounded-xl hover:bg-rose-100 transition-colors"
                  title="Sửa"
                >
                  <Edit2 className="w-4 h-4" />
                </button>
                <button 
                  onClick={() => setDeleteConfirmId(assignment.id)}
                  className="p-2 bg-rose-50 text-rose-600 rounded-xl hover:bg-rose-100 transition-colors"
                  title="Xóa"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>

              <div className="flex justify-between items-start mb-4 pr-20">
                <div
                  className={`px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider ${
                    assignment.status === 'completed'
                      ? 'bg-emerald-100 text-emerald-700'
                      : 'bg-amber-100 text-amber-700'
                  }`}
                >
                  {assignment.status === 'completed' ? 'Đã hoàn thành' : 'Đang chờ'}
                </div>
              </div>
              
              <h3 className="text-xl font-bold text-slate-800 mb-2 pr-12">{assignment.title}</h3>
              
              <div className="flex items-center gap-2 text-slate-500 font-medium mb-4">
                <Calendar className="w-4 h-4" /> Hạn nộp: {assignment.dueDate}
              </div>
              
              <div className="mt-auto pt-4 border-t border-slate-100 flex items-center justify-between">
                <p className="text-sm text-slate-600 font-medium flex items-center gap-2">
                  {assignment.assignedTo.includes('all') ? (
                    <><Users className="w-4 h-4 text-rose-600" /> <span className="font-bold text-rose-700">Cả lớp</span></>
                  ) : (
                    <><User className="w-4 h-4 text-purple-500" /> <span className="font-bold text-purple-600 truncate max-w-[150px]" title={assignment.assignedTo.join(', ')}>
                      {assignment.assignedTo.length > 1 
                        ? `${assignment.assignedTo[0]} và ${assignment.assignedTo.length - 1} hs khác` 
                        : assignment.assignedTo[0]}
                    </span></>
                  )}
                </p>
                {assignment.status === 'completed' ? (
                  <CheckCircle2 className="w-6 h-6 text-emerald-500" />
                ) : (
                  <Clock className="w-6 h-6 text-amber-500" />
                )}
              </div>
            </motion.div>
          ))}
        </AnimatePresence>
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
                  {editingId ? 'Sửa bài tập' : 'Tạo bài tập mới'}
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
                  <label className="block text-sm font-bold text-slate-700 mb-2">Tên bài tập</label>
                  <input 
                    type="text" 
                    required
                    value={formData.title}
                    onChange={e => setFormData({...formData, title: e.target.value})}
                    className="w-full px-4 py-3 rounded-xl border-2 border-slate-200 focus:border-rose-500 focus:ring-0 transition-colors font-medium"
                    placeholder="Nhập tên bài tập..."
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-bold text-slate-700 mb-2">Hạn nộp</label>
                    <input 
                      type="date" 
                      required
                      value={formData.dueDate}
                      onChange={e => setFormData({...formData, dueDate: e.target.value})}
                      className="w-full px-4 py-3 rounded-xl border-2 border-slate-200 focus:border-rose-500 focus:ring-0 transition-colors font-medium text-slate-700"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-bold text-slate-700 mb-2">Trạng thái</label>
                    <select 
                      value={formData.status}
                      onChange={e => setFormData({...formData, status: e.target.value})}
                      className="w-full px-4 py-3 rounded-xl border-2 border-slate-200 focus:border-rose-500 focus:ring-0 transition-colors font-medium text-slate-700 bg-white"
                    >
                      <option value="pending">Đang chờ</option>
                      <option value="completed">Đã hoàn thành</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-bold text-slate-700 mb-2">Giao cho</label>
                  <div className="bg-slate-50 border-2 border-slate-200 rounded-xl p-4 max-h-48 overflow-y-auto space-y-2">
                    <label className="flex items-center gap-3 p-2 hover:bg-white rounded-lg cursor-pointer transition-colors">
                      <input 
                        type="checkbox"
                        checked={formData.assignedTo.includes('all')}
                        onChange={(e) => {
                          if (e.target.checked) {
                            setFormData({...formData, assignedTo: ['all']});
                          } else {
                            setFormData({...formData, assignedTo: []});
                          }
                        }}
                        className="w-5 h-5 rounded border-slate-300 text-rose-600 focus:ring-rose-500"
                      />
                      <span className="font-bold text-slate-800">Cả lớp</span>
                    </label>
                    <div className="h-px bg-slate-200 my-2"></div>
                    {mockStudents.map(student => (
                      <label key={student.id} className="flex items-center gap-3 p-2 hover:bg-white rounded-lg cursor-pointer transition-colors">
                        <input 
                          type="checkbox"
                          checked={!formData.assignedTo.includes('all') && formData.assignedTo.includes(student.name)}
                          onChange={(e) => {
                            let newAssignedTo = [...formData.assignedTo].filter(a => a !== 'all');
                            if (e.target.checked) {
                              newAssignedTo.push(student.name);
                            } else {
                              newAssignedTo = newAssignedTo.filter(name => name !== student.name);
                            }
                            
                            // If all students are selected, just set to 'all'
                            if (newAssignedTo.length === mockStudents.length) {
                              newAssignedTo = ['all'];
                            }
                            
                            setFormData({...formData, assignedTo: newAssignedTo});
                          }}
                          className="w-5 h-5 rounded border-slate-300 text-rose-600 focus:ring-rose-500"
                        />
                        <span className="font-medium text-slate-700">{student.name}</span>
                      </label>
                    ))}
                  </div>
                  {formData.assignedTo.length === 0 && (
                    <p className="text-rose-500 text-sm mt-2 font-medium">Vui lòng chọn ít nhất một học sinh hoặc cả lớp.</p>
                  )}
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
                    className="flex-1 px-6 py-3 bg-rose-700 text-white rounded-xl font-bold hover:bg-rose-800 transition-colors shadow-lg shadow-rose-200"
                  >
                    {editingId ? 'Lưu thay đổi' : 'Tạo bài tập'}
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
      </div>
    </FolderNavigation>
  );
}
