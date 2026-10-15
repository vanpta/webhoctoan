import React, { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { mockQuestions } from '../data/mockData';
import { Database, Edit, Trash2, PlusCircle, X, Save, AlertCircle, GripVertical, Download, Upload } from 'lucide-react';
import { toast } from 'sonner';
import * as XLSX from 'xlsx';
import { FolderNavigation } from '../components/FolderNavigation';

const QUESTION_TYPES = [
  { id: 'multiple-choice', label: '4 Lựa chọn (Trắc nghiệm)' },
  { id: 'true-false', label: 'Đúng / Sai' },
  { id: 'short-answer', label: 'Trả lời ngắn' },
  { id: 'essay', label: 'Tự luận' },
  { id: 'ordering', label: 'Sắp xếp thứ tự' },
  { id: 'drag-drop', label: 'Kéo thả từ' },
];

export default function QuestionBank() {
  const [selectedSchool, setSelectedSchool] = useState<any>(null);
  const [selectedClass, setSelectedClass] = useState<string | null>(null);
  const [questions, setQuestions] = useState<any[]>(mockQuestions);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  // Form State
  const [formData, setFormData] = useState({
    type: 'multiple-choice',
    question: '',
    options: ['', '', '', ''],
    correctAnswer: '',
    explanation: ''
  });

  const handleDelete = (id: number) => {
    if (window.confirm('Bạn có chắc chắn muốn xóa câu hỏi này?')) {
      setQuestions(questions.filter(q => q.id !== id));
      toast.success('Đã xóa câu hỏi thành công!');
    }
  };

  const openModal = (question?: any) => {
    if (question) {
      setEditingId(question.id);
      setFormData({
        type: question.type || 'multiple-choice',
        question: question.question || '',
        options: question.options || ['', '', '', ''],
        correctAnswer: question.correctAnswer || '',
        explanation: question.explanation || ''
      });
    } else {
      setEditingId(null);
      setFormData({
        type: 'multiple-choice',
        question: '',
        options: ['', '', '', ''],
        correctAnswer: '',
        explanation: ''
      });
    }
    setIsModalOpen(true);
  };

  const handleSave = () => {
    if (!formData.question.trim()) {
      toast.error('Vui lòng nhập nội dung câu hỏi');
      return;
    }

    if (formData.type === 'multiple-choice') {
      if (formData.options.some(opt => !opt.trim())) {
        toast.error('Vui lòng nhập đầy đủ 4 lựa chọn');
        return;
      }
      if (!formData.correctAnswer) {
        toast.error('Vui lòng chọn đáp án đúng');
        return;
      }
    }

    if (formData.type === 'true-false' && !formData.correctAnswer) {
      toast.error('Vui lòng chọn Đúng hoặc Sai');
      return;
    }

    if ((formData.type === 'short-answer' || formData.type === 'drag-drop') && !formData.correctAnswer) {
      toast.error('Vui lòng nhập đáp án');
      return;
    }

    if (formData.type === 'ordering' && formData.options.some(opt => !opt.trim())) {
      toast.error('Vui lòng nhập đầy đủ các mục để sắp xếp');
      return;
    }

    const newQuestion = {
      id: editingId || Date.now(),
      ...formData
    };

    if (editingId) {
      setQuestions(questions.map(q => q.id === editingId ? newQuestion : q));
      toast.success('Đã cập nhật câu hỏi!');
    } else {
      setQuestions([newQuestion, ...questions]);
      toast.success('Đã thêm câu hỏi mới!');
    }
    
    setIsModalOpen(false);
  };

  const handleOptionChange = (index: number, value: string) => {
    const newOptions = [...formData.options];
    newOptions[index] = value;
    setFormData({ ...formData, options: newOptions });
  };

  const addOrderingItem = () => {
    setFormData({ ...formData, options: [...formData.options, ''] });
  };

  const removeOrderingItem = (index: number) => {
    const newOptions = formData.options.filter((_, i) => i !== index);
    setFormData({ ...formData, options: newOptions });
  };

  const getTypeLabel = (type: string) => {
    return QUESTION_TYPES.find(t => t.id === type)?.label || type;
  };

  const handleDownloadTemplate = () => {
    const wsData = [
      ['Loại câu hỏi (type)', 'Nội dung câu hỏi', 'Lựa chọn 1', 'Lựa chọn 2', 'Lựa chọn 3', 'Lựa chọn 4', 'Đáp án đúng', 'Giải thích'],
      ['multiple-choice', 'Thủ đô của Việt Nam là gì?', 'Hồ Chí Minh', 'Hà Nội', 'Đà Nẵng', 'Hải Phòng', 'Hà Nội', 'Hà Nội là thủ đô của VN'],
      ['true-false', 'Mặt trời mọc ở hướng Tây', '', '', '', '', 'Sai', 'Mặt trời mọc hướng Đông, lặn hướng Tây'],
      ['short-answer', 'Nước sôi ở bao nhiêu độ C?', '', '', '', '', '100', 'Ở áp suất tiêu chuẩn'],
      ['drag-drop', 'Thủ đô của Nhật Bản là [Tokyo]', '', '', '', '', 'Tokyo', ''],
      ['ordering', 'Sắp xếp các số sau theo thứ tự tăng dần', '1', '2', '3', '4', '', ''],
      ['essay', 'Phân tích nhân vật Thúy Kiều', '', '', '', '', 'Gợi ý: Tài sắc vẹn toàn...', '']
    ];
    const ws = XLSX.utils.aoa_to_sheet(wsData);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Template");
    XLSX.writeFile(wb, "Mau_Nhap_Cau_Hoi.xlsx");
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (evt) => {
      try {
        const bstr = evt.target?.result;
        const wb = XLSX.read(bstr, { type: 'binary' });
        const wsname = wb.SheetNames[0];
        const ws = wb.Sheets[wsname];
        const data = XLSX.utils.sheet_to_json(ws, { header: 1 });
        
        const newQuestions: any[] = [];
        // Skip header row (index 0)
        for (let i = 1; i < data.length; i++) {
          const row: any = data[i];
          if (!row || row.length === 0 || !row[0]) continue;

          const type = row[0];
          const question = row[1] || '';
          const opt1 = row[2] || '';
          const opt2 = row[3] || '';
          const opt3 = row[4] || '';
          const opt4 = row[5] || '';
          const correctAnswer = row[6] || '';
          const explanation = row[7] || '';

          let options = [];
          if (type === 'multiple-choice' || type === 'ordering') {
            options = [opt1, opt2, opt3, opt4].filter(Boolean);
          }

          newQuestions.push({
            id: Date.now() + i,
            type,
            question,
            options,
            correctAnswer,
            explanation
          });
        }

        if (newQuestions.length > 0) {
          setQuestions(prev => [...newQuestions, ...prev]);
          toast.success(`Đã nhập thành công ${newQuestions.length} câu hỏi từ file Excel!`);
        } else {
          toast.error('Không tìm thấy dữ liệu hợp lệ trong file Excel.');
        }
      } catch (error) {
        console.error(error);
        toast.error('Lỗi khi đọc file Excel. Vui lòng kiểm tra lại định dạng.');
      }
      if (fileInputRef.current) fileInputRef.current.value = '';
    };
    reader.readAsBinaryString(file);
  };

  return (
    <FolderNavigation
      title="Ngân hàng Câu hỏi 📚"
      subtitle="Quản lí và chỉnh sửa câu hỏi theo từng cấp học và lớp học"
      selectedSchool={selectedSchool}
      setSelectedSchool={setSelectedSchool}
      selectedClass={selectedClass}
      setSelectedClass={setSelectedClass}
    >
      <div className="space-y-8 pb-12">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-4">
          <div>
            <h2 className="text-3xl font-extrabold text-slate-800 tracking-tight">Câu hỏi {selectedClass}</h2>
            <p className="text-slate-500 mt-2 font-medium">Quản lý danh sách câu hỏi cho {selectedClass}</p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
          <button 
            onClick={handleDownloadTemplate}
            className="flex items-center gap-2 px-4 py-3 bg-white text-slate-700 border border-slate-200 rounded-2xl font-bold hover:bg-slate-50 transition-colors shadow-sm"
          >
            <Download className="w-5 h-5" /> Tải file mẫu
          </button>
          
          <input 
            type="file" 
            accept=".xlsx, .xls" 
            className="hidden" 
            ref={fileInputRef}
            onChange={handleFileUpload}
          />
          <button 
            onClick={() => fileInputRef.current?.click()}
            className="flex items-center gap-2 px-4 py-3 bg-emerald-50 text-emerald-700 border border-emerald-200 rounded-2xl font-bold hover:bg-emerald-100 transition-colors shadow-sm"
          >
            <Upload className="w-5 h-5" /> Nhập từ Excel
          </button>

          <button 
            onClick={() => openModal()}
            className="flex items-center gap-2 px-6 py-3 bg-rose-700 text-white rounded-2xl font-bold hover:bg-rose-800 transition-colors shadow-lg shadow-rose-200"
          >
            <PlusCircle className="w-5 h-5" /> Thêm câu hỏi
          </button>
        </div>
      </div>

      <div className="bg-white rounded-3xl shadow-xl shadow-slate-200/50 border border-slate-100 overflow-hidden">

        <div className="p-6 border-b border-slate-100 flex items-center gap-4 bg-slate-50/50">
          <Database className="w-6 h-6 text-rose-600" />
          <h2 className="text-xl font-bold text-slate-800">Tất cả câu hỏi ({questions.length})</h2>
        </div>
        <div className="divide-y divide-slate-100">
          {questions.length === 0 ? (
            <div className="p-12 text-center text-slate-500">
              Chưa có câu hỏi nào. Hãy thêm câu hỏi mới!
            </div>
          ) : (
            questions.map((q, idx) => (
              <motion.div
                key={q.id}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                whileHover={{ backgroundColor: '#f8fafc' }}
                className="p-6 flex items-start gap-6 transition-colors group"
              >
                <div className="w-10 h-10 rounded-full bg-rose-100 text-rose-800 font-black flex items-center justify-center shrink-0">
                  {idx + 1}
                </div>
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-2">
                    <span className="px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider bg-slate-200 text-slate-700">
                      {getTypeLabel(q.type)}
                    </span>
                  </div>
                  <h3 className="text-lg font-bold text-slate-800 mb-2">{q.question}</h3>
                  
                  {q.type === 'multiple-choice' && (
                    <div className="grid grid-cols-2 gap-2 mt-3 mb-3">
                      {q.options?.map((opt: string, i: number) => (
                        <div key={i} className={`p-2 rounded-lg text-sm border ${opt === q.correctAnswer ? 'bg-emerald-50 border-emerald-200 text-emerald-700 font-medium' : 'bg-slate-50 border-slate-200 text-slate-600'}`}>
                          {String.fromCharCode(65 + i)}. {opt}
                        </div>
                      ))}
                    </div>
                  )}

                  {q.type === 'ordering' && (
                    <div className="flex flex-col gap-1 mt-3 mb-3">
                      {q.options?.map((opt: string, i: number) => (
                        <div key={i} className="px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm text-slate-600 flex items-center gap-2">
                          <span className="w-5 h-5 rounded-full bg-slate-200 flex items-center justify-center text-xs font-bold">{i + 1}</span>
                          {opt}
                        </div>
                      ))}
                    </div>
                  )}

                  {(q.type === 'short-answer' || q.type === 'true-false' || q.type === 'drag-drop' || q.type === 'fill-in-blank') && (
                    <p className="text-emerald-600 font-medium text-sm mt-2">Đáp án: {q.correctAnswer}</p>
                  )}
                  
                  {q.type === 'essay' && (
                    <p className="text-emerald-600 font-medium text-sm mt-2">Gợi ý chấm điểm: {q.correctAnswer || 'Không có'}</p>
                  )}

                </div>
                <div className="flex gap-2 shrink-0 opacity-0 group-hover:opacity-100 transition-opacity">
                  <button 
                    onClick={() => openModal(q)}
                    className="p-2 text-slate-400 hover:text-rose-700 hover:bg-rose-50 rounded-xl transition-colors"
                  >
                    <Edit className="w-5 h-5" />
                  </button>
                  <button 
                    onClick={() => handleDelete(q.id)}
                    className="p-2 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-xl transition-colors"
                  >
                    <Trash2 className="w-5 h-5" />
                  </button>
                </div>
              </motion.div>
            ))
          )}
        </div>
      </div>

      {/* Modal Thêm/Sửa Câu hỏi */}
      <AnimatePresence>
        {isModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-white rounded-3xl shadow-2xl w-full max-w-2xl overflow-hidden flex flex-col max-h-[90vh]"
            >
              <div className="p-6 border-b border-slate-100 flex justify-between items-center bg-slate-50">
                <h2 className="text-2xl font-bold text-slate-800">
                  {editingId ? 'Chỉnh sửa câu hỏi' : 'Thêm câu hỏi mới'}
                </h2>
                <button 
                  onClick={() => setIsModalOpen(false)}
                  className="p-2 text-slate-400 hover:bg-slate-200 rounded-full transition-colors"
                >
                  <X className="w-6 h-6" />
                </button>
              </div>

              <div className="p-6 overflow-y-auto flex-1 space-y-6">
                {/* Loại câu hỏi */}
                <div>
                  <label className="block text-sm font-bold text-slate-700 mb-2">Loại câu hỏi</label>
                  <select
                    value={formData.type}
                    onChange={(e) => {
                      const newType = e.target.value;
                      let newOptions = formData.options;
                      if (newType === 'multiple-choice' && newOptions.length !== 4) newOptions = ['', '', '', ''];
                      if (newType === 'ordering' && newOptions.length < 2) newOptions = ['', '', ''];
                      setFormData({ ...formData, type: newType, options: newOptions, correctAnswer: '' });
                    }}
                    className="w-full px-4 py-3 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:ring-2 focus:ring-rose-500 outline-none transition-all"
                  >
                    {QUESTION_TYPES.map(type => (
                      <option key={type.id} value={type.id}>{type.label}</option>
                    ))}
                  </select>
                </div>

                {/* Nội dung câu hỏi */}
                <div>
                  <label className="block text-sm font-bold text-slate-700 mb-2">Nội dung câu hỏi</label>
                  <textarea
                    value={formData.question}
                    onChange={(e) => setFormData({ ...formData, question: e.target.value })}
                    placeholder={formData.type === 'drag-drop' ? "Ví dụ: Thủ đô của Việt Nam là [Hà Nội]" : "Nhập nội dung câu hỏi..."}
                    className="w-full px-4 py-3 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:ring-2 focus:ring-rose-500 outline-none transition-all min-h-[100px] resize-y"
                  />
                  {formData.type === 'drag-drop' && (
                    <p className="text-xs text-slate-500 mt-2 flex items-center gap-1">
                      <AlertCircle className="w-4 h-4" /> Sử dụng dấu ngoặc vuông [ ] để đánh dấu từ cần kéo thả.
                    </p>
                  )}
                </div>

                {/* Phần Render theo loại câu hỏi */}
                <div className="p-5 bg-slate-50 rounded-2xl border border-slate-100">
                  
                  {/* 1. Multiple Choice */}
                  {formData.type === 'multiple-choice' && (
                    <div className="space-y-4">
                      <label className="block text-sm font-bold text-slate-700">Các lựa chọn & Đáp án đúng</label>
                      {formData.options.slice(0, 4).map((opt, idx) => (
                        <div key={idx} className="flex items-center gap-3">
                          <input
                            type="radio"
                            name="correctAnswer"
                            checked={formData.correctAnswer === opt && opt !== ''}
                            onChange={() => setFormData({ ...formData, correctAnswer: opt })}
                            className="w-5 h-5 text-rose-600 focus:ring-rose-500"
                          />
                          <input
                            type="text"
                            value={opt}
                            onChange={(e) => {
                              handleOptionChange(idx, e.target.value);
                              // Update correctAnswer if the edited option was the correct one
                              if (formData.correctAnswer === formData.options[idx]) {
                                setFormData(prev => ({ ...prev, correctAnswer: e.target.value }));
                              }
                            }}
                            placeholder={`Lựa chọn ${String.fromCharCode(65 + idx)}`}
                            className="flex-1 px-4 py-2 rounded-lg border border-slate-200 focus:ring-2 focus:ring-rose-500 outline-none"
                          />
                        </div>
                      ))}
                    </div>
                  )}

                  {/* 2. True / False */}
                  {formData.type === 'true-false' && (
                    <div className="space-y-4">
                      <label className="block text-sm font-bold text-slate-700">Chọn đáp án đúng</label>
                      <div className="flex gap-4">
                        <label className={`flex-1 flex items-center justify-center gap-2 p-4 rounded-xl border-2 cursor-pointer transition-all ${formData.correctAnswer === 'Đúng' ? 'border-emerald-500 bg-emerald-50 text-emerald-700' : 'border-slate-200 bg-white hover:bg-slate-50'}`}>
                          <input type="radio" name="tf" className="hidden" checked={formData.correctAnswer === 'Đúng'} onChange={() => setFormData({ ...formData, correctAnswer: 'Đúng' })} />
                          <span className="font-bold">Đúng</span>
                        </label>
                        <label className={`flex-1 flex items-center justify-center gap-2 p-4 rounded-xl border-2 cursor-pointer transition-all ${formData.correctAnswer === 'Sai' ? 'border-rose-500 bg-rose-50 text-rose-700' : 'border-slate-200 bg-white hover:bg-slate-50'}`}>
                          <input type="radio" name="tf" className="hidden" checked={formData.correctAnswer === 'Sai'} onChange={() => setFormData({ ...formData, correctAnswer: 'Sai' })} />
                          <span className="font-bold">Sai</span>
                        </label>
                      </div>
                    </div>
                  )}

                  {/* 3. Short Answer / Drag Drop */}
                  {(formData.type === 'short-answer' || formData.type === 'drag-drop') && (
                    <div className="space-y-2">
                      <label className="block text-sm font-bold text-slate-700">Đáp án chính xác</label>
                      <input
                        type="text"
                        value={formData.correctAnswer}
                        onChange={(e) => setFormData({ ...formData, correctAnswer: e.target.value })}
                        placeholder={formData.type === 'drag-drop' ? "Nhập các từ khóa, cách nhau bằng dấu phẩy" : "Nhập câu trả lời ngắn..."}
                        className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-rose-500 outline-none"
                      />
                    </div>
                  )}

                  {/* 4. Essay */}
                  {formData.type === 'essay' && (
                    <div className="space-y-2">
                      <label className="block text-sm font-bold text-slate-700">Gợi ý / Tiêu chí chấm điểm (Tùy chọn)</label>
                      <textarea
                        value={formData.correctAnswer}
                        onChange={(e) => setFormData({ ...formData, correctAnswer: e.target.value })}
                        placeholder="Nhập các ý chính cần có trong bài làm..."
                        className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-rose-500 outline-none min-h-[100px]"
                      />
                    </div>
                  )}

                  {/* 5. Ordering */}
                  {formData.type === 'ordering' && (
                    <div className="space-y-4">
                      <label className="block text-sm font-bold text-slate-700">Nhập các mục theo thứ tự ĐÚNG</label>
                      <div className="space-y-2">
                        {formData.options.map((opt, idx) => (
                          <div key={idx} className="flex items-center gap-3">
                            <div className="p-2 text-slate-400 cursor-move">
                              <GripVertical className="w-5 h-5" />
                            </div>
                            <span className="font-bold text-slate-400 w-4">{idx + 1}.</span>
                            <input
                              type="text"
                              value={opt}
                              onChange={(e) => handleOptionChange(idx, e.target.value)}
                              placeholder={`Mục ${idx + 1}`}
                              className="flex-1 px-4 py-2 rounded-lg border border-slate-200 focus:ring-2 focus:ring-rose-500 outline-none"
                            />
                            {formData.options.length > 2 && (
                              <button onClick={() => removeOrderingItem(idx)} className="p-2 text-rose-500 hover:bg-rose-50 rounded-lg">
                                <X className="w-5 h-5" />
                              </button>
                            )}
                          </div>
                        ))}
                      </div>
                      <button 
                        onClick={addOrderingItem}
                        className="text-sm font-bold text-rose-700 hover:text-rose-800 flex items-center gap-1 mt-2"
                      >
                        <PlusCircle className="w-4 h-4" /> Thêm mục
                      </button>
                    </div>
                  )}

                </div>

                {/* Giải thích */}
                <div>
                  <label className="block text-sm font-bold text-slate-700 mb-2">Giải thích đáp án (Tùy chọn)</label>
                  <textarea
                    value={formData.explanation}
                    onChange={(e) => setFormData({ ...formData, explanation: e.target.value })}
                    placeholder="Giải thích vì sao lại có đáp án này..."
                    className="w-full px-4 py-3 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:ring-2 focus:ring-rose-500 outline-none transition-all min-h-[80px]"
                  />
                </div>

              </div>

              <div className="p-6 border-t border-slate-100 bg-slate-50 flex justify-end gap-3">
                <button 
                  onClick={() => setIsModalOpen(false)}
                  className="px-6 py-3 rounded-xl font-bold text-slate-600 hover:bg-slate-200 transition-colors"
                >
                  Hủy
                </button>
                <button 
                  onClick={handleSave}
                  className="px-6 py-3 rounded-xl font-bold text-white bg-rose-700 hover:bg-rose-800 transition-colors flex items-center gap-2 shadow-lg shadow-rose-200"
                >
                  <Save className="w-5 h-5" /> Lưu câu hỏi
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
      </div>
    </FolderNavigation>
  );
}
