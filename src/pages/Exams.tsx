import React, { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { mockExams } from '../data/mockData';
import { FileText, PlusCircle, Edit2, Trash2, Send, X, Clock, BookOpen, GraduationCap, Calendar, CheckCircle2, Circle, HelpCircle, AlignLeft, Heading, Eye, UploadCloud, Loader2, Sparkles, Wand2, Copy, Shuffle, Folder, ChevronRight, FolderOpen, School } from 'lucide-react';
import { toast } from 'sonner';

type ExamStatus = 'draft' | 'published';

type Exam = {
  id: number;
  title: string;
  subject: string;
  grade: string;
  category?: string;
  duration: number;
  academicYear: string;
  examCode?: string;
  status: ExamStatus;
  createdAt: string;
};

const GRADES = Array.from({ length: 12 }, (_, i) => (i + 1).toString());
const BASE_CATEGORIES = [
  'Ôn tập kiểm tra theo chuyên đề',
  'Ôn tập giữa HKI',
  'Ôn tập cuối HKI',
  'Ôn tập giữa HKII',
  'Ôn tập cuối HKII',
  'Ôn tập hè'
];
const SPECIAL_GRADES = ['5', '9', '10'];
const SPECIAL_CATEGORY = 'Ôn thi vào lớp tiếp theo';

type QuestionType = 'multiple_choice' | 'true_false' | 'short_answer' | 'essay' | 'section_header';

type Question = {
  id: string;
  type: QuestionType;
  content: string;
  points: number;
  options?: string[]; // for multiple_choice
  correctOption?: number;
  statements?: string[]; // for true_false
  correctStatements?: boolean[];
  correctAnswer?: string; // for short_answer
  referenceAnswer?: string; // for essay
};

export default function Exams() {
  const [exams, setExams] = useState<Exam[]>(mockExams as Exam[]);
  const [isEditorOpen, setIsEditorOpen] = useState(false);
  const [isAssignOpen, setIsAssignOpen] = useState(false);
  const [editingExam, setEditingExam] = useState<Exam | null>(null);
  const [deleteConfirmId, setDeleteConfirmId] = useState<number | null>(null);
  const [assigningExam, setAssigningExam] = useState<Exam | null>(null);
  const [isPreviewMode, setIsPreviewMode] = useState(false);
  
  // Navigation State
  const [selectedLevel, setSelectedLevel] = useState<'Tiểu học' | 'THCS' | 'THPT' | null>(null);
  const [selectedGrade, setSelectedGrade] = useState<string | null>(null);
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);

  const levels = [
    { name: 'Tiểu học', grades: ['1', '2', '3', '4', '5'], icon: BookOpen, color: 'from-pink-400 to-rose-500', shadow: 'shadow-rose-200', bg: 'bg-rose-50', text: 'text-rose-600' },
    { name: 'THCS', grades: ['6', '7', '8', '9'], icon: School, color: 'from-blue-400 to-rose-500', shadow: 'shadow-rose-200', bg: 'bg-rose-50', text: 'text-rose-600' },
    { name: 'THPT', grades: ['10', '11', '12'], icon: GraduationCap, color: 'from-emerald-400 to-teal-500', shadow: 'shadow-teal-200', bg: 'bg-teal-50', text: 'text-teal-600' }
  ];

  // AI Generator State
  const [isAIGeneratorOpen, setIsAIGeneratorOpen] = useState(false);
  const [aiOption, setAiOption] = useState<'topic' | 'similar' | 'variants'>('topic');
  const [aiTopic, setAiTopic] = useState('');
  const [aiBaseExamId, setAiBaseExamId] = useState('');
  const [aiVariantCount, setAiVariantCount] = useState(2);
  const [aiSelectedGrade, setAiSelectedGrade] = useState<string>('6');
  const [aiSelectedCategory, setAiSelectedCategory] = useState<string>(BASE_CATEGORIES[0]);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isUploading, setIsUploading] = useState(false);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const validTypes = ['.pdf', '.doc', '.docx', '.html'];
    const isValid = validTypes.some(ext => file.name.toLowerCase().endsWith(ext));
    if (!isValid) {
      toast.error('Định dạng không hỗ trợ', { description: 'Vui lòng tải lên file PDF, Word hoặc HTML.' });
      return;
    }

    setIsUploading(true);
    const toastId = toast.loading('Đang phân tích và trích xuất nội dung đề thi...', {
      description: `File: ${file.name}`
    });

    // Simulate extraction process
    setTimeout(() => {
      setIsUploading(false);
      toast.success('Trích xuất thành công!', { id: toastId });
      
      setEditingExam(null);
      setFormData({
        title: file.name.replace(/\.[^/.]+$/, ""),
        subject: 'Toán',
        grade: selectedGrade || '6',
        category: selectedCategory || BASE_CATEGORIES[0],
        duration: 90,
        academicYear: '2025 - 2026',
        examCode: '602',
      });
      
      setQuestions([
        {
          id: '0', type: 'section_header',
          content: 'PHẦN I. CÂU TRẮC NGHIỆM NHIỀU PHƯƠNG ÁN LỰA CHỌN',
          points: 0
        },
        { 
          id: '1', type: 'multiple_choice', 
          content: 'Nội dung câu hỏi 1 được trích xuất tự động từ file...', 
          points: 0.25, 
          options: ['Đáp án A', 'Đáp án B', 'Đáp án C', 'Đáp án D'],
          correctOption: 0
        },
        {
          id: '2', type: 'section_header',
          content: 'PHẦN II. CÂU TRẮC NGHIỆM ĐÚNG SAI',
          points: 0
        },
        { 
          id: '3', type: 'true_false', 
          content: 'Nội dung câu hỏi đúng sai được trích xuất tự động từ file...', 
          points: 1.0, 
          statements: ['Khẳng định a', 'Khẳng định b', 'Khẳng định c', 'Khẳng định d'],
          correctStatements: [true, false, true, false]
        }
      ]);
      
      setIsEditorOpen(true);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }, 2500);
  };

  const handleAIGenerate = (e: React.FormEvent) => {
    e.preventDefault();
    setIsAIGeneratorOpen(false);
    
    if ((aiOption === 'similar' || aiOption === 'variants') && !aiBaseExamId) {
      toast.error('Vui lòng chọn đề gốc!');
      return;
    }

    const toastId = toast.loading('AI đang phân tích và sinh đề kiểm tra...', {
      description: aiOption === 'topic' ? `Chủ đề: ${aiTopic}` : 'Đang xử lý dữ liệu từ đề gốc...'
    });

    setTimeout(() => {
      toast.success('Sinh đề thành công!', { id: toastId });
      setEditingExam(null);
      
      let title = '';
      if (aiOption === 'topic') title = `Đề kiểm tra: ${aiTopic.substring(0, 30)}...`;
      if (aiOption === 'similar') {
         const base = exams.find(x => x.id === Number(aiBaseExamId));
         title = base ? `${base.title} (Bản tương tự)` : 'Đề tương tự';
      }
      if (aiOption === 'variants') {
         const base = exams.find(x => x.id === Number(aiBaseExamId));
         title = base ? `${base.title} (Mã đề mới)` : 'Mã đề mới';
      }

      setFormData({
        title,
        subject: 'Toán',
        grade: aiSelectedGrade,
        category: aiSelectedCategory,
        duration: 45,
        academicYear: '2025 - 2026',
        examCode: Math.floor(Math.random() * 900 + 100).toString(),
      });

      setQuestions([
        {
          id: '0', type: 'section_header',
          content: 'PHẦN I. TRẮC NGHIỆM (AI SINH TỰ ĐỘNG)',
          points: 0
        },
        { 
          id: '1', type: 'multiple_choice', 
          content: aiOption === 'similar' ? 'Câu hỏi đã được thay đổi số liệu, giữ nguyên dạng bài và mức độ...' : 'Câu hỏi trắc nghiệm được AI sinh ra dựa trên yêu cầu của bạn...', 
          points: 0.25, 
          options: ['Lựa chọn A', 'Lựa chọn B', 'Lựa chọn C', 'Lựa chọn D'],
          correctOption: Math.floor(Math.random() * 4)
        },
        {
          id: '2', type: 'section_header',
          content: 'PHẦN II. TỰ LUẬN',
          points: 0
        },
        { 
          id: '3', type: 'essay', 
          content: aiOption === 'similar' ? 'Bài toán tự luận với số liệu mới, cùng phương pháp giải...' : 'Câu hỏi tự luận đòi hỏi tư duy logic, được AI tổng hợp...', 
          points: 2.0, 
          referenceAnswer: 'Gợi ý đáp án từ AI...'
        }
      ]);
      
      setIsEditorOpen(true);
      setAiTopic('');
      setAiBaseExamId('');
    }, 3000);
  };

  // Editor State
  const [formData, setFormData] = useState({
    title: '',
    subject: 'Toán',
    grade: selectedGrade || '6',
    category: selectedCategory || BASE_CATEGORIES[0],
    duration: 90,
    academicYear: '2025 - 2026',
    examCode: '601',
  });
  const [questions, setQuestions] = useState<Question[]>([]);

  const handleOpenEditor = (exam?: Exam) => {
    setIsPreviewMode(false);
    if (exam) {
      setEditingExam(exam);
      setFormData({
        title: exam.title,
        subject: exam.subject,
        grade: exam.grade,
        category: exam.category || selectedCategory || BASE_CATEGORIES[0],
        duration: exam.duration,
        academicYear: exam.academicYear || '2025 - 2026',
        examCode: exam.examCode || '601',
      });
      // Mock loading questions
      setQuestions([
        {
          id: '0', type: 'section_header',
          content: 'PHẦN I. TRẮC NGHIỆM (7,0 ĐIỂM)',
          points: 0
        },
        { 
          id: '1', type: 'multiple_choice', 
          content: 'Phân số nào dưới đây bằng với phân số -5/9?', 
          points: 0.25, 
          options: ['10/-18', '-10/27', '5/9', '-15/18'],
          correctOption: 1
        },
        { 
          id: '2', type: 'true_false', 
          content: 'Bạn An có 20 quyển vở. An lấy 1/4 số vở đó để ghi bài môn Toán, và lấy 1/5 số vở đó để ghi bài môn Ngữ văn.\n\nXác định các khẳng định sau đây là Đúng hay Sai?', 
          points: 1.0, 
          statements: [
            'Phân số chỉ số vở An dùng để ghi bài môn Toán là 1/4.', 
            'Phân số chỉ số vở An dùng để ghi bài môn Ngữ văn là 1/5.',
            'Số quyển vở An dùng để ghi bài môn Toán là 5 quyển.',
            'Số quyển vở An còn lại là 11 quyển.'
          ],
          correctStatements: [true, true, true, false]
        },
        { 
          id: '3', type: 'short_answer', 
          content: 'Tìm x, biết: x - 1/5 = -3/10', 
          points: 0.5,
          correctAnswer: '-1/10'
        },
        { 
          id: '4', type: 'essay', 
          content: 'So sánh hai phân số: -4/7 và -5/9', 
          points: 0.5,
          referenceAnswer: 'Ta có: -4/7 = -36/63\n-5/9 = -35/63\nVì -36 < -35 nên -36/63 < -35/63. Vậy -4/7 < -5/9.'
        },
      ]);
    } else {
      setEditingExam(null);
      setFormData({
        title: '',
        subject: 'Toán',
        grade: selectedGrade || '6',
        category: selectedCategory || BASE_CATEGORIES[0],
        duration: 90,
        academicYear: '2025 - 2026',
        examCode: '601',
      });
      setQuestions([]);
    }
    setIsEditorOpen(true);
  };

  const handleCloseEditor = () => {
    setIsEditorOpen(false);
    setEditingExam(null);
  };

  const handleSaveExam = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingExam) {
      setExams(exams.map(ex => ex.id === editingExam.id ? { ...ex, ...formData } : ex));
      toast.success('Đã cập nhật đề kiểm tra!');
    } else {
      const newId = exams.length > 0 ? Math.max(...exams.map(ex => ex.id)) + 1 : 1;
      setExams([...exams, { 
        id: newId, 
        ...formData, 
        status: 'draft', 
        createdAt: new Date().toISOString().split('T')[0] 
      }]);
      toast.success('Đã tạo đề kiểm tra mới!');
    }
    handleCloseEditor();
  };

  const handleDelete = (id: number) => {
    setExams(exams.filter(ex => ex.id !== id));
    setDeleteConfirmId(null);
    toast.success('Đã xóa đề kiểm tra!');
  };

  const handleOpenAssign = (exam: Exam) => {
    setAssigningExam(exam);
    setIsAssignOpen(true);
  };

  const handleAssign = (e: React.FormEvent) => {
    e.preventDefault();
    toast.success(`Đã giao đề "${assigningExam?.title}" thành công!`);
    setIsAssignOpen(false);
    setAssigningExam(null);
  };

  const addQuestion = (type: QuestionType) => {
    const newQ: Question = {
      id: Date.now().toString(),
      type,
      content: type === 'section_header' ? 'PHẦN ...' : '',
      points: type === 'section_header' ? 0 : (type === 'multiple_choice' ? 0.25 : type === 'true_false' ? 1.0 : 0.5),
      ...(type === 'multiple_choice' ? { options: ['', '', '', ''], correctOption: 0 } : {}),
      ...(type === 'true_false' ? { statements: ['', '', '', ''], correctStatements: [true, true, true, true] } : {}),
      ...(type === 'short_answer' ? { correctAnswer: '' } : {}),
      ...(type === 'essay' ? { referenceAnswer: '' } : {}),
    };
    setQuestions([...questions, newQ]);
  };

  const updateQuestion = (id: string, updates: Partial<Question>) => {
    setQuestions(questions.map(q => q.id === id ? { ...q, ...updates } : q));
  };

  const removeQuestion = (id: string) => {
    setQuestions(questions.filter(q => q.id !== id));
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-8"
    >
      <div className="flex justify-between items-end">
        <div>
          <h1 className="text-4xl font-extrabold text-slate-800 tracking-tight">Quản lý Đề kiểm tra 📝</h1>
          <p className="text-slate-500 mt-2 text-lg font-medium">Tạo, chỉnh sửa và giao đề kiểm tra cho học sinh</p>
        </div>
        <div className="flex gap-3">
          <input 
            type="file" 
            accept=".pdf,.doc,.docx,.html" 
            className="hidden" 
            ref={fileInputRef}
            onChange={handleFileUpload}
          />
          <button 
            onClick={() => fileInputRef.current?.click()}
            disabled={isUploading}
            className="flex items-center gap-2 px-6 py-3 bg-white border-2 border-rose-600 text-rose-600 rounded-2xl font-bold hover:bg-rose-50 transition-colors shadow-sm disabled:opacity-70"
          >
            {isUploading ? <Loader2 className="w-5 h-5 animate-spin" /> : <UploadCloud className="w-5 h-5" />}
            {isUploading ? 'Đang xử lý...' : 'Tải đề lên'}
          </button>
          <button 
            onClick={() => {
              setAiSelectedGrade(selectedGrade || '6');
              setAiSelectedCategory(selectedCategory || BASE_CATEGORIES[0]);
              setIsAIGeneratorOpen(true);
            }}
            className="flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-purple-600 to-rose-600 text-white rounded-2xl font-bold hover:from-purple-700 hover:to-rose-700 transition-colors shadow-lg shadow-purple-200"
          >
            <Sparkles className="w-5 h-5" /> Sinh đề bằng AI
          </button>
          <button 
            onClick={() => handleOpenEditor()}
            className="flex items-center gap-2 px-6 py-3 bg-slate-800 text-white rounded-2xl font-bold hover:bg-slate-900 transition-colors shadow-lg"
          >
            <PlusCircle className="w-5 h-5" /> Tạo thủ công
          </button>
        </div>
      </div>

      {/* Breadcrumbs */}
      <div className="flex items-center gap-2 text-slate-600 bg-white px-5 py-3.5 rounded-2xl shadow-sm border border-slate-100 w-fit">
        <button 
          onClick={() => { setSelectedLevel(null); setSelectedGrade(null); setSelectedCategory(null); }} 
          className={`font-bold flex items-center gap-2 transition-colors ${!selectedLevel ? 'text-rose-600' : 'hover:text-rose-600'}`}
        >
          <Folder className="w-5 h-5" /> Tất cả cấp học
        </button>
        {selectedLevel && (
          <>
            <ChevronRight className="w-4 h-4 text-slate-400" />
            <button 
              onClick={() => { setSelectedGrade(null); setSelectedCategory(null); }} 
              className={`font-bold transition-colors ${!selectedGrade ? levels.find(l => l.name === selectedLevel)?.text : 'hover:text-rose-600'}`}
            >
              Cấp {selectedLevel}
            </button>
          </>
        )}
        {selectedGrade && (
          <>
            <ChevronRight className="w-4 h-4 text-slate-400" />
            <button 
              onClick={() => setSelectedCategory(null)} 
              className={`font-bold transition-colors ${!selectedCategory ? levels.find(l => l.name === selectedLevel)?.text : 'hover:text-rose-600'}`}
            >
              Lớp {selectedGrade}
            </button>
          </>
        )}
        {selectedCategory && (
          <>
            <ChevronRight className="w-4 h-4 text-slate-400" />
            <span className={`font-bold ${levels.find(l => l.name === selectedLevel)?.text}`}>{selectedCategory}</span>
          </>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
        <AnimatePresence mode="popLayout">
          {!selectedLevel ? (
            // Level Selection
            <motion.div
              key="levels"
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="col-span-full grid grid-cols-1 md:grid-cols-3 gap-8"
            >
              {levels.map(level => {
                const totalExams = exams.filter(e => level.grades.includes(e.grade)).length;
                const Icon = level.icon;
                return (
                  <motion.button
                    key={level.name}
                    whileHover={{ y: -8, scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={() => setSelectedLevel(level.name as any)}
                    className={`bg-gradient-to-br ${level.color} rounded-[2rem] p-8 shadow-2xl ${level.shadow} flex flex-col items-center justify-center gap-6 cursor-pointer group text-white border-4 border-white/20 relative overflow-hidden text-left w-full`}
                  >
                    <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full blur-3xl -mr-20 -mt-20 pointer-events-none" />
                    <div className="absolute bottom-0 left-0 w-48 h-48 bg-black/10 rounded-full blur-2xl -ml-10 -mb-10 pointer-events-none" />
                    
                    <div className="w-24 h-24 bg-white/20 backdrop-blur-md rounded-3xl flex items-center justify-center group-hover:bg-white/30 transition-colors border border-white/30 z-10 shadow-inner">
                      <Icon className="w-12 h-12 text-white" />
                    </div>
                    <div className="text-center z-10">
                      <h3 className="text-3xl font-black tracking-tight drop-shadow-sm">Cấp {level.name}</h3>
                      <p className="text-white/90 font-medium mt-2 text-lg bg-black/10 px-4 py-1.5 rounded-full backdrop-blur-sm inline-block">{totalExams} đề kiểm tra</p>
                    </div>
                  </motion.button>
                );
              })}
            </motion.div>
          ) : !selectedGrade ? (
            // Grade Selection
            <motion.div
              key="grades"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="col-span-full grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-6"
            >
              {levels.find(l => l.name === selectedLevel)?.grades.map((grade) => {
                const totalExams = exams.filter(e => e.grade === grade).length;
                const levelStyle = levels.find(l => l.name === selectedLevel);
                return (
                  <motion.button
                    key={`grade-${grade}`}
                    layout
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.9 }}
                    onClick={() => setSelectedGrade(grade)}
                    className="bg-white rounded-[2rem] p-6 shadow-xl shadow-slate-200/50 border border-slate-100 flex flex-col items-center gap-4 group hover:border-rose-300 hover:shadow-2xl hover:shadow-rose-100/50 transition-all text-center relative overflow-hidden"
                  >
                    <div className={`absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500 bg-gradient-to-br ${levelStyle?.color} pointer-events-none`} style={{ opacity: 0.03 }} />
                    <div className={`w-20 h-20 rounded-2xl ${levelStyle?.bg} ${levelStyle?.text} flex items-center justify-center group-hover:scale-110 transition-transform duration-500 shadow-inner`}>
                      <Folder className="w-10 h-10" />
                    </div>
                    <div>
                      <h3 className="text-2xl font-black text-slate-800 group-hover:text-rose-700 transition-colors">Lớp {grade}</h3>
                      <p className="text-sm font-bold text-slate-400 mt-1 bg-slate-50 px-3 py-1 rounded-full inline-block">{totalExams} đề kiểm tra</p>
                    </div>
                  </motion.button>
                );
              })}
            </motion.div>
          ) : !selectedCategory ? (
            // Category Selection
            <motion.div
              key="categories"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="col-span-full grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
            >
              {[...BASE_CATEGORIES, ...(SPECIAL_GRADES.includes(selectedGrade) ? [SPECIAL_CATEGORY] : [])].map((category) => {
                const totalExams = exams.filter(e => e.grade === selectedGrade && (e.category === category || (!e.category && category === BASE_CATEGORIES[0]))).length;
                const levelStyle = levels.find(l => l.name === selectedLevel);
                return (
                  <motion.button
                    key={`cat-${category}`}
                    layout
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.9 }}
                    onClick={() => setSelectedCategory(category)}
                    className="bg-white rounded-[2rem] p-6 shadow-xl shadow-slate-200/50 border border-slate-100 flex items-center gap-5 group hover:border-rose-300 hover:shadow-2xl hover:shadow-rose-100/50 transition-all text-left relative overflow-hidden"
                  >
                    <div className={`absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500 bg-gradient-to-r ${levelStyle?.color} pointer-events-none`} style={{ opacity: 0.03 }} />
                    <div className={`w-16 h-16 rounded-2xl ${levelStyle?.bg} ${levelStyle?.text} flex items-center justify-center shrink-0 group-hover:scale-110 transition-transform duration-500 shadow-inner`}>
                      <FolderOpen className="w-8 h-8" />
                    </div>
                    <div>
                      <h3 className="text-lg font-bold text-slate-800 group-hover:text-rose-700 transition-colors line-clamp-2 leading-tight">{category}</h3>
                      <p className="text-sm font-bold text-slate-400 mt-2 bg-slate-50 px-3 py-1 rounded-full inline-block">{totalExams} đề kiểm tra</p>
                    </div>
                  </motion.button>
                );
              })}
            </motion.div>
          ) : (
            // Render Exams
            <motion.div
              key="exams"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="col-span-full grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6"
            >
              {exams.filter(e => e.grade === selectedGrade && (e.category === selectedCategory || (!e.category && selectedCategory === BASE_CATEGORIES[0]))).map((exam) => (
              <motion.div
                key={exam.id}
                layout
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.9 }}
                className="bg-white rounded-[2rem] p-6 shadow-xl shadow-slate-200/50 border border-slate-100 flex flex-col group hover:shadow-2xl hover:shadow-rose-100/50 transition-all duration-300 relative overflow-hidden"
              >
                <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-rose-500 to-purple-500 opacity-0 group-hover:opacity-100 transition-opacity" />
                <div className="flex justify-between items-start mb-5">
                  <div className="bg-rose-50 text-rose-600 p-3.5 rounded-2xl group-hover:scale-110 transition-transform shadow-inner">
                    <FileText className="w-6 h-6" />
                  </div>
                  <span className={`px-4 py-1.5 rounded-full text-xs font-black uppercase tracking-wider shadow-sm ${
                    exam.status === 'published' ? 'bg-emerald-100 text-emerald-700 border border-emerald-200' : 'bg-amber-100 text-amber-700 border border-amber-200'
                  }`}>
                    {exam.status === 'published' ? 'Đã xuất bản' : 'Bản nháp'}
                  </span>
                </div>
                
                <h3 className="text-xl font-black text-slate-800 mb-3 line-clamp-2 leading-tight group-hover:text-rose-600 transition-colors">{exam.title}</h3>
                
                <div className="space-y-2.5 mb-6 flex-1 bg-slate-50 p-4 rounded-2xl border border-slate-100">
                  <p className="text-sm font-medium text-slate-600 flex items-center gap-3">
                    <BookOpen className="w-4 h-4 text-rose-400" /> Môn: <span className="font-bold text-slate-800">{exam.subject}</span>
                  </p>
                  <p className="text-sm font-medium text-slate-600 flex items-center gap-3">
                    <GraduationCap className="w-4 h-4 text-rose-400" /> Lớp: <span className="font-bold text-slate-800">{exam.grade}</span>
                  </p>
                  <p className="text-sm font-medium text-slate-600 flex items-center gap-3">
                    <Clock className="w-4 h-4 text-rose-400" /> Thời gian: <span className="font-bold text-slate-800">{exam.duration} phút</span>
                  </p>
                  <p className="text-sm font-medium text-slate-600 flex items-center gap-3">
                    <Calendar className="w-4 h-4 text-rose-400" /> Năm học: <span className="font-bold text-slate-800">{exam.academicYear}</span>
                  </p>
                </div>

                <div className="flex gap-2 pt-4 border-t border-slate-100">
                  <button 
                    onClick={() => handleOpenAssign(exam)}
                    className="flex-1 flex items-center justify-center gap-2 py-2.5 bg-rose-50 text-rose-700 rounded-xl font-bold hover:bg-rose-100 transition-colors"
                  >
                    <Send className="w-4 h-4" /> Giao đề
                  </button>
                  <button 
                    onClick={() => handleOpenEditor(exam)}
                    className="p-2.5 bg-slate-50 text-slate-600 rounded-xl hover:bg-slate-100 transition-colors"
                    title="Sửa đề"
                  >
                    <Edit2 className="w-4 h-4" />
                  </button>
                  
                  <div className="relative">
                    {deleteConfirmId === exam.id ? (
                      <div className="absolute bottom-full right-0 mb-2 w-48 bg-white shadow-xl rounded-xl p-3 border border-slate-100 z-10">
                        <p className="text-sm font-bold text-slate-700 mb-2 text-center">Xóa đề này?</p>
                        <div className="flex gap-2">
                          <button onClick={() => setDeleteConfirmId(null)} className="flex-1 py-1.5 bg-slate-100 text-slate-600 rounded-lg text-xs font-bold hover:bg-slate-200">Hủy</button>
                          <button onClick={() => handleDelete(exam.id)} className="flex-1 py-1.5 bg-rose-500 text-white rounded-lg text-xs font-bold hover:bg-rose-600">Xóa</button>
                        </div>
                      </div>
                    ) : (
                      <button 
                        onClick={() => setDeleteConfirmId(exam.id)}
                        className="p-2.5 bg-rose-50 text-rose-600 rounded-xl hover:bg-rose-100 transition-colors"
                        title="Xóa đề"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                </div>
              </motion.div>
              ))}
              {exams.filter(e => e.grade === selectedGrade && (e.category === selectedCategory || (!e.category && selectedCategory === BASE_CATEGORIES[0]))).length === 0 && (
                <div className="col-span-full p-12 text-center text-slate-500 font-medium border-2 border-dashed border-slate-200 rounded-3xl">
                  Chưa có đề kiểm tra nào trong thư mục này.
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* AI Generator Modal */}
      <AnimatePresence>
        {isAIGeneratorOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center px-4">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsAIGeneratorOpen(false)}
              className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="bg-white rounded-3xl shadow-2xl w-full max-w-2xl relative z-10 overflow-hidden"
            >
              <div className="p-6 border-b border-slate-100 flex justify-between items-center bg-gradient-to-r from-purple-50 to-rose-50">
                <h2 className="text-xl font-bold text-slate-800 flex items-center gap-2">
                  <Sparkles className="w-6 h-6 text-purple-600" /> Sinh đề kiểm tra tự động
                </h2>
                <button 
                  onClick={() => setIsAIGeneratorOpen(false)}
                  className="p-2 text-slate-400 hover:text-slate-600 hover:bg-white rounded-xl transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <form onSubmit={handleAIGenerate} className="p-6 space-y-6">
                <div className="grid grid-cols-3 gap-4">
                  <button
                    type="button"
                    onClick={() => setAiOption('topic')}
                    className={`p-4 rounded-2xl border-2 text-left transition-all ${aiOption === 'topic' ? 'border-purple-500 bg-purple-50' : 'border-slate-100 hover:border-purple-200'}`}
                  >
                    <Wand2 className={`w-6 h-6 mb-2 ${aiOption === 'topic' ? 'text-purple-600' : 'text-slate-400'}`} />
                    <h3 className={`font-bold ${aiOption === 'topic' ? 'text-purple-900' : 'text-slate-700'}`}>Theo chủ đề</h3>
                    <p className="text-xs text-slate-500 mt-1">Tạo đề mới hoàn toàn từ một chủ đề cụ thể</p>
                  </button>
                  <button
                    type="button"
                    onClick={() => setAiOption('similar')}
                    className={`p-4 rounded-2xl border-2 text-left transition-all ${aiOption === 'similar' ? 'border-purple-500 bg-purple-50' : 'border-slate-100 hover:border-purple-200'}`}
                  >
                    <Copy className={`w-6 h-6 mb-2 ${aiOption === 'similar' ? 'text-purple-600' : 'text-slate-400'}`} />
                    <h3 className={`font-bold ${aiOption === 'similar' ? 'text-purple-900' : 'text-slate-700'}`}>Đề tương tự</h3>
                    <p className="text-xs text-slate-500 mt-1">Thay đổi số liệu, giữ nguyên mức độ và kiến thức từng câu</p>
                  </button>
                  <button
                    type="button"
                    onClick={() => setAiOption('variants')}
                    className={`p-4 rounded-2xl border-2 text-left transition-all ${aiOption === 'variants' ? 'border-purple-500 bg-purple-50' : 'border-slate-100 hover:border-purple-200'}`}
                  >
                    <Shuffle className={`w-6 h-6 mb-2 ${aiOption === 'variants' ? 'text-purple-600' : 'text-slate-400'}`} />
                    <h3 className={`font-bold ${aiOption === 'variants' ? 'text-purple-900' : 'text-slate-700'}`}>Trộn mã đề</h3>
                    <p className="text-xs text-slate-500 mt-1">Đổi số liệu, xáo trộn câu hỏi từ đề gốc</p>
                  </button>
                </div>

                <div className="bg-slate-50 p-5 rounded-2xl border border-slate-100 space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-bold text-slate-700 mb-2">Lớp</label>
                      <select 
                        required
                        value={aiSelectedGrade}
                        onChange={e => {
                          setAiSelectedGrade(e.target.value);
                          setAiSelectedCategory(BASE_CATEGORIES[0]);
                        }}
                        className="w-full px-4 py-3 rounded-xl border-2 border-slate-200 focus:border-purple-500 focus:ring-0 transition-colors font-medium text-slate-700 bg-white"
                      >
                        <option value="">-- Chọn lớp --</option>
                        {GRADES.map(g => <option key={g} value={g}>Lớp {g}</option>)}
                      </select>
                    </div>
                    <div>
                      <label className="block text-sm font-bold text-slate-700 mb-2">Thư mục</label>
                      <select 
                        required
                        value={aiSelectedCategory}
                        onChange={e => setAiSelectedCategory(e.target.value)}
                        className="w-full px-4 py-3 rounded-xl border-2 border-slate-200 focus:border-purple-500 focus:ring-0 transition-colors font-medium text-slate-700 bg-white"
                      >
                        {BASE_CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
                        {SPECIAL_GRADES.includes(aiSelectedGrade) && <option value={SPECIAL_CATEGORY}>{SPECIAL_CATEGORY}</option>}
                      </select>
                    </div>
                  </div>

                  {aiOption === 'topic' && (
                    <div>
                      <label className="block text-sm font-bold text-slate-700 mb-2">Nhập chủ đề hoặc nội dung yêu cầu</label>
                      <textarea 
                        required
                        value={aiTopic}
                        onChange={e => setAiTopic(e.target.value)}
                        placeholder="VD: Đề kiểm tra 15 phút môn Toán lớp 6, phần Phân số, gồm 5 câu trắc nghiệm và 1 câu tự luận..."
                        className="w-full px-4 py-3 rounded-xl border-2 border-slate-200 focus:border-purple-500 focus:ring-0 transition-colors font-medium text-slate-700 bg-white min-h-[100px]"
                      />
                    </div>
                  )}

                  {(aiOption === 'similar' || aiOption === 'variants') && (
                    <div className="space-y-4">
                      <div>
                        <label className="block text-sm font-bold text-slate-700 mb-2">Chọn đề gốc</label>
                        <select 
                          required
                          value={aiBaseExamId}
                          onChange={e => setAiBaseExamId(e.target.value)}
                          className="w-full px-4 py-3 rounded-xl border-2 border-slate-200 focus:border-purple-500 focus:ring-0 transition-colors font-medium text-slate-700 bg-white"
                        >
                          <option value="">-- Chọn đề kiểm tra --</option>
                          {exams.map(ex => (
                            <option key={ex.id} value={ex.id}>{ex.title} ({ex.subject} - Lớp {ex.grade})</option>
                          ))}
                        </select>
                      </div>
                      {aiOption === 'variants' && (
                        <div>
                          <label className="block text-sm font-bold text-slate-700 mb-2">Số lượng mã đề cần tạo</label>
                          <input 
                            type="number" 
                            min="2" max="10"
                            required
                            value={aiVariantCount}
                            onChange={e => setAiVariantCount(Number(e.target.value))}
                            className="w-full px-4 py-3 rounded-xl border-2 border-slate-200 focus:border-purple-500 focus:ring-0 transition-colors font-medium text-slate-700 bg-white"
                          />
                        </div>
                      )}
                    </div>
                  )}
                </div>

                <div className="pt-2 flex gap-3">
                  <button 
                    type="button"
                    onClick={() => setIsAIGeneratorOpen(false)}
                    className="flex-1 px-6 py-3 bg-slate-100 text-slate-700 rounded-xl font-bold hover:bg-slate-200 transition-colors"
                  >
                    Hủy
                  </button>
                  <button 
                    type="submit"
                    className="flex-1 px-6 py-3 bg-purple-600 text-white rounded-xl font-bold hover:bg-purple-700 transition-colors shadow-lg shadow-purple-200 flex items-center justify-center gap-2"
                  >
                    <Sparkles className="w-5 h-5" /> Bắt đầu sinh đề
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Editor Modal */}
      <AnimatePresence>
        {isEditorOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center px-4 py-8">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={handleCloseEditor}
              className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="bg-white rounded-3xl shadow-2xl w-full max-w-5xl max-h-full flex flex-col relative z-10 overflow-hidden"
            >
              <div className="p-6 border-b border-slate-100 flex justify-between items-center bg-slate-50/50 shrink-0">
                <h2 className="text-2xl font-bold text-slate-800 flex items-center gap-3">
                  <FileText className="w-6 h-6 text-rose-600" />
                  {editingExam ? 'Sửa đề kiểm tra' : 'Tạo đề kiểm tra mới'}
                </h2>
                <div className="flex items-center gap-4">
                  <button
                    onClick={() => setIsPreviewMode(!isPreviewMode)}
                    className={`flex items-center gap-2 px-4 py-2 rounded-xl font-bold text-sm transition-colors ${isPreviewMode ? 'bg-rose-100 text-rose-700' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'}`}
                  >
                    {isPreviewMode ? <Edit2 className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    {isPreviewMode ? 'Chế độ chỉnh sửa' : 'Xem trước bản in'}
                  </button>
                  <button 
                    onClick={handleCloseEditor}
                    className="p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-xl transition-colors"
                  >
                    <X className="w-6 h-6" />
                  </button>
                </div>
              </div>

              {isPreviewMode ? (
                <div className="flex-1 overflow-y-auto p-8 bg-slate-200 flex justify-center">
                  <div className="bg-white w-full max-w-[210mm] min-h-[297mm] p-12 shadow-sm text-black font-serif">
                    {/* Header */}
                    <div className="flex justify-between items-start mb-6 border-b-2 border-black pb-4">
                      <div className="text-center font-bold">
                        <p>TRƯỜNG TH, THCS VÀ THPT IRIS</p>
                        <p>NĂM HỌC {formData.academicYear}</p>
                      </div>
                      <div className="text-center font-bold">
                        <p className="text-xl">{formData.title.toUpperCase()}</p>
                        <p>Môn kiểm tra: {formData.subject}</p>
                        <p>Thời gian: {formData.duration} phút</p>
                      </div>
                    </div>
                    <div className="flex justify-between mb-8 font-semibold">
                      <div>
                        <p>Họ và tên: ....................................................</p>
                        <p className="mt-2">Lớp: ..............................................................</p>
                        <p className="mt-2">Số báo danh: ..............................................</p>
                      </div>
                      <div className="text-right">
                        <p className="border-2 border-black p-2 inline-block">Mã đề: {formData.examCode}</p>
                      </div>
                    </div>
                    
                    {/* Questions */}
                    <div className="space-y-6">
                      {questions.map((q, index) => {
                        if (q.type === 'section_header') {
                          return <h3 key={q.id} className="font-bold text-lg uppercase mt-8">{q.content}</h3>;
                        }
                        return (
                          <div key={q.id} className="text-justify">
                            <p className="font-semibold mb-2">
                              Câu {questions.slice(0, index + 1).filter(qu => qu.type !== 'section_header').length}: <span className="font-normal whitespace-pre-wrap">{q.content}</span>
                            </p>
                            {q.type === 'multiple_choice' && q.options && (
                              <div className="grid grid-cols-2 gap-y-2 gap-x-8 ml-4">
                                {q.options.map((opt, i) => (
                                  <div key={i}>
                                    <span className="font-semibold">{String.fromCharCode(65 + i)}.</span> {opt}
                                  </div>
                                ))}
                              </div>
                            )}
                            {q.type === 'true_false' && q.statements && (
                              <div className="ml-4 mt-2">
                                {q.statements.map((stmt, i) => (
                                  <div key={i} className="mb-1">
                                    <span className="font-semibold">{String.fromCharCode(97 + i)})</span> {stmt}
                                  </div>
                                ))}
                              </div>
                            )}
                            {q.type === 'short_answer' && (
                              <div className="ml-4 mt-2">
                                <p>Đáp án: ....................................................</p>
                              </div>
                            )}
                            {q.type === 'essay' && (
                              <div className="ml-4 mt-2 space-y-4">
                                <p>................................................................................................................................................</p>
                                <p>................................................................................................................................................</p>
                                <p>................................................................................................................................................</p>
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>
              ) : (
              <div className="flex-1 overflow-y-auto p-6 flex flex-col lg:flex-row gap-8">
                {/* Left: Settings */}
                <div className="w-full lg:w-1/3 space-y-6">
                  <div className="bg-slate-50 p-5 rounded-2xl border border-slate-100 space-y-4">
                    <h3 className="font-bold text-slate-800 text-lg border-b border-slate-200 pb-2">Thông tin chung</h3>
                    <div>
                      <label className="block text-sm font-bold text-slate-700 mb-1">Tên đề kiểm tra</label>
                      <input 
                        type="text" 
                        value={formData.title}
                        onChange={e => setFormData({...formData, title: e.target.value})}
                        className="w-full px-3 py-2 rounded-lg border border-slate-200 focus:border-rose-500 focus:ring-1 focus:ring-rose-500 outline-none"
                        placeholder="VD: Đề kiểm tra giữa học kì II"
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-bold text-slate-700 mb-1">Môn học</label>
                        <input 
                          type="text" 
                          value={formData.subject}
                          onChange={e => setFormData({...formData, subject: e.target.value})}
                          className="w-full px-3 py-2 rounded-lg border border-slate-200 focus:border-rose-500 focus:ring-1 focus:ring-rose-500 outline-none"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-bold text-slate-700 mb-1">Lớp</label>
                        <select 
                          value={formData.grade}
                          onChange={e => {
                            const newGrade = e.target.value;
                            let newCategory = formData.category;
                            if (formData.category === SPECIAL_CATEGORY && !SPECIAL_GRADES.includes(newGrade)) {
                              newCategory = BASE_CATEGORIES[0];
                            }
                            setFormData({...formData, grade: newGrade, category: newCategory});
                          }}
                          className="w-full px-3 py-2 rounded-lg border border-slate-200 focus:border-rose-500 focus:ring-1 focus:ring-rose-500 outline-none bg-white"
                        >
                          {GRADES.map(g => <option key={g} value={g}>Lớp {g}</option>)}
                        </select>
                      </div>
                    </div>
                    <div>
                      <label className="block text-sm font-bold text-slate-700 mb-1">Phân loại / Thư mục</label>
                      <select 
                        value={formData.category}
                        onChange={e => setFormData({...formData, category: e.target.value})}
                        className="w-full px-3 py-2 rounded-lg border border-slate-200 focus:border-rose-500 focus:ring-1 focus:ring-rose-500 outline-none bg-white"
                      >
                        {[...BASE_CATEGORIES, ...(SPECIAL_GRADES.includes(formData.grade) ? [SPECIAL_CATEGORY] : [])].map(c => (
                          <option key={c} value={c}>{c}</option>
                        ))}
                      </select>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-bold text-slate-700 mb-1">Thời gian (phút)</label>
                        <input 
                          type="number" 
                          value={formData.duration}
                          onChange={e => setFormData({...formData, duration: Number(e.target.value)})}
                          className="w-full px-3 py-2 rounded-lg border border-slate-200 focus:border-rose-500 focus:ring-1 focus:ring-rose-500 outline-none"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-bold text-slate-700 mb-1">Năm học</label>
                        <input 
                          type="text" 
                          value={formData.academicYear}
                          onChange={e => setFormData({...formData, academicYear: e.target.value})}
                          className="w-full px-3 py-2 rounded-lg border border-slate-200 focus:border-rose-500 focus:ring-1 focus:ring-rose-500 outline-none"
                        />
                      </div>
                    </div>
                    <div>
                      <label className="block text-sm font-bold text-slate-700 mb-1">Mã đề</label>
                      <input 
                        type="text" 
                        value={formData.examCode || ''}
                        onChange={e => setFormData({...formData, examCode: e.target.value})}
                        className="w-full px-3 py-2 rounded-lg border border-slate-200 focus:border-rose-500 focus:ring-1 focus:ring-rose-500 outline-none"
                        placeholder="VD: 601"
                      />
                    </div>
                  </div>

                  <div className="bg-rose-50 p-5 rounded-2xl border border-rose-100 space-y-3">
                    <h3 className="font-bold text-rose-900 text-lg">Thêm nội dung</h3>
                    <button onClick={() => addQuestion('section_header')} className="w-full flex items-center gap-2 px-4 py-2 bg-slate-800 text-white rounded-xl font-semibold hover:bg-slate-700 transition-colors shadow-md mb-4">
                      <Heading className="w-4 h-4" /> Thêm Phần / Tiêu đề
                    </button>
                    <button onClick={() => addQuestion('multiple_choice')} className="w-full flex items-center gap-2 px-4 py-2 bg-white text-rose-700 rounded-xl font-semibold hover:bg-rose-100 transition-colors border border-rose-200">
                      <Circle className="w-4 h-4" /> Trắc nghiệm nhiều lựa chọn
                    </button>
                    <button onClick={() => addQuestion('true_false')} className="w-full flex items-center gap-2 px-4 py-2 bg-white text-rose-700 rounded-xl font-semibold hover:bg-rose-100 transition-colors border border-rose-200">
                      <CheckCircle2 className="w-4 h-4" /> Trắc nghiệm Đúng - Sai
                    </button>
                    <button onClick={() => addQuestion('short_answer')} className="w-full flex items-center gap-2 px-4 py-2 bg-white text-rose-700 rounded-xl font-semibold hover:bg-rose-100 transition-colors border border-rose-200">
                      <HelpCircle className="w-4 h-4" /> Trả lời ngắn
                    </button>
                    <button onClick={() => addQuestion('essay')} className="w-full flex items-center gap-2 px-4 py-2 bg-white text-rose-700 rounded-xl font-semibold hover:bg-rose-100 transition-colors border border-rose-200">
                      <AlignLeft className="w-4 h-4" /> Tự luận
                    </button>
                  </div>
                </div>

                {/* Right: Questions Builder */}
                <div className="w-full lg:w-2/3 space-y-6">
                  <div className="flex justify-between items-center border-b border-slate-200 pb-2">
                    <h3 className="font-bold text-slate-800 text-xl">Nội dung đề ({questions.length} câu)</h3>
                  </div>

                  <div className="space-y-6">
                    <AnimatePresence>
                      {questions.map((q, index) => (
                        <motion.div 
                          key={q.id}
                          layout
                          initial={{ opacity: 0, y: 20 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, scale: 0.95 }}
                          className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm relative group"
                        >
                          <button 
                            onClick={() => removeQuestion(q.id)}
                            className="absolute top-4 right-4 p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors opacity-0 group-hover:opacity-100"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                          
                          <div className="flex items-center gap-3 mb-4">
                            {q.type === 'section_header' ? (
                              <div className="flex-1 flex items-center gap-4">
                                <div className="bg-slate-800 text-white p-2 rounded-lg">
                                  <Heading className="w-5 h-5" />
                                </div>
                                <input
                                  type="text"
                                  value={q.content}
                                  onChange={e => updateQuestion(q.id, { content: e.target.value })}
                                  placeholder="VD: PHẦN I. TRẮC NGHIỆM (7,0 ĐIỂM)"
                                  className="flex-1 px-4 py-3 rounded-xl border-2 border-slate-200 focus:border-slate-800 focus:ring-0 outline-none font-bold text-lg uppercase"
                                />
                              </div>
                            ) : (
                              <>
                                <span className="bg-rose-100 text-rose-700 px-2 py-1 rounded-lg font-bold text-sm">Câu {questions.slice(0, index + 1).filter(qu => qu.type !== 'section_header').length}</span>
                                <span className="text-sm font-semibold text-slate-500 uppercase tracking-wider">
                                  {q.type === 'multiple_choice' && 'Nhiều lựa chọn'}
                                  {q.type === 'true_false' && 'Đúng - Sai'}
                                  {q.type === 'short_answer' && 'Trả lời ngắn'}
                                  {q.type === 'essay' && 'Tự luận'}
                                </span>
                                <div className="ml-auto mr-8 flex items-center gap-2">
                                  <label className="text-sm text-slate-500 font-medium">Điểm:</label>
                                  <input 
                                    type="number" 
                                    step="0.25"
                                    value={q.points}
                                    onChange={e => updateQuestion(q.id, { points: Number(e.target.value) })}
                                    className="w-16 px-2 py-1 rounded border border-slate-200 text-sm outline-none focus:border-rose-500"
                                  />
                                </div>
                              </>
                            )}
                          </div>

                          {q.type !== 'section_header' && (
                            <textarea
                              value={q.content}
                              onChange={e => updateQuestion(q.id, { content: e.target.value })}
                              placeholder="Nhập nội dung câu hỏi..."
                              className="w-full px-3 py-2 rounded-xl border border-slate-200 focus:border-rose-500 focus:ring-1 focus:ring-rose-500 outline-none min-h-[80px] mb-4 resize-y"
                            />
                          )}

                          {q.type === 'multiple_choice' && q.options && (
                            <div className="grid grid-cols-2 gap-4 mt-4">
                              {q.options.map((opt, i) => (
                                <div key={i} className={`flex items-center gap-3 p-2 rounded-xl border ${q.correctOption === i ? 'border-rose-500 bg-rose-50' : 'border-slate-100 bg-slate-50'}`}>
                                  <input 
                                    type="radio" 
                                    name={`mc-${q.id}`} 
                                    checked={q.correctOption === i}
                                    onChange={() => updateQuestion(q.id, { correctOption: i })}
                                    className="w-4 h-4 text-rose-600 cursor-pointer" 
                                  />
                                  <span className="font-bold text-slate-500">{String.fromCharCode(65 + i)}.</span>
                                  <input 
                                    type="text"
                                    value={opt}
                                    onChange={e => {
                                      const newOpts = [...q.options!];
                                      newOpts[i] = e.target.value;
                                      updateQuestion(q.id, { options: newOpts });
                                    }}
                                    placeholder={`Đáp án ${String.fromCharCode(65 + i)}`}
                                    className="flex-1 px-3 py-1.5 rounded-lg border border-slate-200 focus:border-rose-500 outline-none text-sm bg-white"
                                  />
                                </div>
                              ))}
                            </div>
                          )}

                          {q.type === 'true_false' && q.statements && (
                            <div className="space-y-2 mt-4 bg-slate-50 p-4 rounded-xl border border-slate-100">
                              <div className="grid grid-cols-12 gap-2 font-bold text-slate-600 text-sm mb-2 px-2 border-b border-slate-200 pb-2">
                                <div className="col-span-8">Khẳng định</div>
                                <div className="col-span-2 text-center text-rose-600">Đúng</div>
                                <div className="col-span-2 text-center text-rose-600">Sai</div>
                              </div>
                              {q.statements.map((stmt, i) => (
                                <div key={i} className="grid grid-cols-12 gap-2 items-center py-1">
                                  <div className="col-span-8 flex items-center gap-2">
                                    <span className="font-bold text-slate-500 w-6">{String.fromCharCode(97 + i)})</span>
                                    <input 
                                      type="text"
                                      value={stmt}
                                      onChange={e => {
                                        const newStmts = [...q.statements!];
                                        newStmts[i] = e.target.value;
                                        updateQuestion(q.id, { statements: newStmts });
                                      }}
                                      placeholder={`Khẳng định ${String.fromCharCode(97 + i)}`}
                                      className="flex-1 px-3 py-1.5 rounded-lg border border-slate-200 focus:border-rose-500 outline-none text-sm"
                                    />
                                  </div>
                                  <div className="col-span-2 flex justify-center">
                                    <input 
                                      type="radio" 
                                      name={`tf-${q.id}-${i}`} 
                                      checked={q.correctStatements?.[i] === true}
                                      onChange={() => {
                                        const newCorrect = [...(q.correctStatements || [true,true,true,true])];
                                        newCorrect[i] = true;
                                        updateQuestion(q.id, { correctStatements: newCorrect });
                                      }}
                                      className="w-4 h-4 text-rose-600 cursor-pointer" 
                                    />
                                  </div>
                                  <div className="col-span-2 flex justify-center">
                                    <input 
                                      type="radio" 
                                      name={`tf-${q.id}-${i}`} 
                                      checked={q.correctStatements?.[i] === false}
                                      onChange={() => {
                                        const newCorrect = [...(q.correctStatements || [true,true,true,true])];
                                        newCorrect[i] = false;
                                        updateQuestion(q.id, { correctStatements: newCorrect });
                                      }}
                                      className="w-4 h-4 text-rose-600 cursor-pointer" 
                                    />
                                  </div>
                                </div>
                              ))}
                            </div>
                          )}

                          {q.type === 'short_answer' && (
                            <div className="mt-4 bg-emerald-50 p-4 rounded-xl border border-emerald-100">
                              <label className="text-sm font-bold text-emerald-800 mb-2 block">Đáp án đúng (để hệ thống chấm tự động):</label>
                              <input 
                                type="text"
                                value={q.correctAnswer || ''}
                                onChange={e => updateQuestion(q.id, { correctAnswer: e.target.value })}
                                placeholder="VD: -1/10, 50km, ..."
                                className="w-full px-3 py-2 rounded-lg border border-emerald-200 focus:border-emerald-500 outline-none text-sm bg-white"
                              />
                            </div>
                          )}

                          {q.type === 'essay' && (
                            <div className="mt-4 bg-amber-50 p-4 rounded-xl border border-amber-100">
                              <label className="text-sm font-bold text-amber-800 mb-2 block">Hướng dẫn chấm / Đáp án tham khảo:</label>
                              <textarea 
                                value={q.referenceAnswer || ''}
                                onChange={e => updateQuestion(q.id, { referenceAnswer: e.target.value })}
                                placeholder="Nhập lời giải chi tiết hoặc các ý chính cần có..."
                                className="w-full px-3 py-2 rounded-lg border border-amber-200 focus:border-amber-500 outline-none text-sm min-h-[100px] bg-white"
                              />
                            </div>
                          )}
                        </motion.div>
                      ))}
                    </AnimatePresence>
                    {questions.length === 0 && (
                      <div className="text-center p-12 border-2 border-dashed border-slate-200 rounded-2xl text-slate-400 font-medium">
                        Chưa có nội dung nào. Hãy thêm từ menu bên trái.
                      </div>
                    )}
                  </div>
                </div>
              </div>
              )}

              <div className="p-6 border-t border-slate-100 bg-slate-50/50 flex justify-end gap-3 shrink-0">
                <button 
                  onClick={handleCloseEditor}
                  className="px-6 py-2.5 bg-white border border-slate-200 text-slate-700 rounded-xl font-bold hover:bg-slate-50 transition-colors"
                >
                  Hủy
                </button>
                <button 
                  onClick={handleSaveExam}
                  className="px-8 py-2.5 bg-rose-600 text-white rounded-xl font-bold hover:bg-rose-700 transition-colors shadow-lg shadow-rose-200"
                >
                  Lưu đề kiểm tra
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Assign Modal */}
      <AnimatePresence>
        {isAssignOpen && assigningExam && (
          <div className="fixed inset-0 z-50 flex items-center justify-center px-4">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsAssignOpen(false)}
              className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="bg-white rounded-3xl shadow-2xl w-full max-w-md relative z-10 overflow-hidden"
            >
              <div className="p-6 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
                <h2 className="text-xl font-bold text-slate-800 flex items-center gap-2">
                  <Send className="w-5 h-5 text-rose-600" /> Giao đề kiểm tra
                </h2>
                <button 
                  onClick={() => setIsAssignOpen(false)}
                  className="p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-xl transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <form onSubmit={handleAssign} className="p-6 space-y-5">
                <div className="bg-rose-50 p-4 rounded-xl border border-rose-100 mb-2">
                  <p className="font-bold text-rose-900">{assigningExam.title}</p>
                  <p className="text-sm text-rose-700 mt-1">Môn {assigningExam.subject} • Lớp {assigningExam.grade} • {assigningExam.duration} phút</p>
                </div>

                <div>
                  <label className="block text-sm font-bold text-slate-700 mb-2">Giao cho lớp / nhóm</label>
                  <select className="w-full px-4 py-3 rounded-xl border-2 border-slate-200 focus:border-rose-500 focus:ring-0 transition-colors font-medium text-slate-700 bg-white">
                    <option>Tất cả học sinh lớp 6A</option>
                    <option>Nhóm học sinh giỏi</option>
                    <option>Nhóm cần phụ đạo</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-bold text-slate-700 mb-2">Hạn chót nộp bài</label>
                  <input 
                    type="datetime-local" 
                    required
                    className="w-full px-4 py-3 rounded-xl border-2 border-slate-200 focus:border-rose-500 focus:ring-0 transition-colors font-medium text-slate-700"
                  />
                </div>

                <div className="pt-4 flex gap-3">
                  <button 
                    type="button"
                    onClick={() => setIsAssignOpen(false)}
                    className="flex-1 px-6 py-3 bg-slate-100 text-slate-700 rounded-xl font-bold hover:bg-slate-200 transition-colors"
                  >
                    Hủy
                  </button>
                  <button 
                    type="submit"
                    className="flex-1 px-6 py-3 bg-rose-600 text-white rounded-xl font-bold hover:bg-rose-700 transition-colors shadow-lg shadow-rose-200"
                  >
                    Giao bài ngay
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
