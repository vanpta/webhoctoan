import React, { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { PlayCircle, FileText, Folder, ArrowLeft, UploadCloud, Loader2, FileUp, MoreVertical, Trash2, Edit2, BookOpen, GraduationCap, School, ChevronRight } from 'lucide-react';
import { toast } from 'sonner';

// Mock data for lectures by grade
const initialLectures = {
  6: [
    {
      id: 1,
      title: "Khám phá Hệ Mặt Trời",
      type: "video",
      url: "https://www.youtube.com/embed/libKVRa01L8",
      thumbnail: "https://picsum.photos/seed/space/400/225"
    },
    {
      id: 2,
      title: "Lịch sử Việt Nam - Bài 1",
      type: "document",
      url: "#",
      thumbnail: "https://picsum.photos/seed/history/400/225"
    },
    {
      id: 3,
      title: "Toán học vui nhộn",
      type: "video",
      url: "https://www.youtube.com/embed/dQw4w9WgXcQ",
      thumbnail: "https://picsum.photos/seed/math/400/225"
    }
  ]
};

export default function Dashboard() {
  const [selectedLevel, setSelectedLevel] = useState<'Tiểu học' | 'THCS' | 'THPT' | null>(null);
  const [selectedGrade, setSelectedGrade] = useState<number | null>(null);
  const [lecturesByGrade, setLecturesByGrade] = useState<Record<number, any[]>>(initialLectures);
  
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [isDragOver, setIsDragOver] = useState(false);

  const grades = Array.from({ length: 12 }, (_, i) => i + 1);

  const processFile = (file: File) => {
    if (!selectedGrade) return;
    
    setIsUploading(true);
    const toastId = toast.loading('Đang tải lên tài liệu...', {
      description: `Đang xử lý file: ${file.name}`
    });
    
    // Mock upload delay
    setTimeout(() => {
      const newLecture = {
        id: Date.now(),
        title: file.name.replace(/\.[^/.]+$/, ""), // remove extension
        type: file.name.toLowerCase().endsWith('.pptx') ? 'pptx' : 'document',
        url: '#', 
        thumbnail: `https://picsum.photos/seed/${Date.now()}/400/225`
      };
      
      setLecturesByGrade(prev => ({
        ...prev,
        [selectedGrade]: [newLecture, ...(prev[selectedGrade] || [])]
      }));
      
      setIsUploading(false);
      
      toast.success('Tải lên thành công!', {
        id: toastId,
        description: `Tài liệu "${newLecture.title}" đã được thêm vào thư mục Lớp ${selectedGrade}.`
      });

      if (fileInputRef.current) fileInputRef.current.value = '';
    }, 2000);
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) processFile(file);
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
    const file = e.dataTransfer.files?.[0];
    if (file) processFile(file);
  };

  const handleDelete = (id: number) => {
    if (!selectedGrade) return;
    setLecturesByGrade(prev => ({
      ...prev,
      [selectedGrade]: prev[selectedGrade].filter(l => l.id !== id)
    }));
    toast.success('Đã xóa tài liệu!');
  };

  const levels = [
    { name: 'Tiểu học', grades: [1, 2, 3, 4, 5], icon: BookOpen, color: 'from-pink-400 to-rose-500', shadow: 'shadow-rose-200', bg: 'bg-rose-50', text: 'text-rose-600' },
    { name: 'THCS', grades: [6, 7, 8, 9], icon: School, color: 'from-blue-400 to-rose-500', shadow: 'shadow-rose-200', bg: 'bg-rose-50', text: 'text-rose-600' },
    { name: 'THPT', grades: [10, 11, 12], icon: GraduationCap, color: 'from-emerald-400 to-teal-500', shadow: 'shadow-teal-200', bg: 'bg-teal-50', text: 'text-teal-600' }
  ];

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      className="space-y-8"
    >
      <div className="flex justify-between items-end">
        <div>
          <h1 className="text-4xl font-extrabold text-slate-800 tracking-tight flex items-center gap-3">
            Bài giảng & Tài liệu <span className="text-5xl">📚</span>
          </h1>
          <p className="text-slate-500 mt-2 text-lg font-medium">Quản lý tài liệu học tập theo từng cấp học và khối lớp</p>
        </div>
      </div>

      {/* Breadcrumbs */}
      <div className="flex items-center gap-2 text-slate-600 bg-white px-5 py-3.5 rounded-2xl shadow-sm border border-slate-100 w-fit">
        <button 
          onClick={() => { setSelectedLevel(null); setSelectedGrade(null); }} 
          className={`font-bold flex items-center gap-2 transition-colors ${!selectedLevel ? 'text-rose-600' : 'hover:text-rose-600'}`}
        >
          <Folder className="w-5 h-5" /> Tất cả cấp học
        </button>
        {selectedLevel && (
          <>
            <ChevronRight className="w-4 h-4 text-slate-400" />
            <button 
              onClick={() => setSelectedGrade(null)} 
              className={`font-bold transition-colors ${!selectedGrade ? levels.find(l => l.name === selectedLevel)?.text : 'hover:text-rose-600'}`}
            >
              Cấp {selectedLevel}
            </button>
          </>
        )}
        {selectedGrade && (
          <>
            <ChevronRight className="w-4 h-4 text-slate-400" />
            <span className={`font-bold ${levels.find(l => l.name === selectedLevel)?.text}`}>Lớp {selectedGrade}</span>
          </>
        )}
      </div>

      <AnimatePresence mode="wait">
        {!selectedLevel ? (
          // Level Selection
          <motion.div
            key="levels"
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            className="grid grid-cols-1 md:grid-cols-3 gap-8"
          >
            {levels.map(level => {
              const totalDocs = level.grades.reduce((acc, grade) => acc + (lecturesByGrade[grade]?.length || 0), 0);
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
                    <p className="text-white/90 font-medium mt-2 text-lg bg-black/10 px-4 py-1.5 rounded-full backdrop-blur-sm inline-block">{totalDocs} tài liệu</p>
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
            className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-6"
          >
            {levels.find(l => l.name === selectedLevel)?.grades.map(grade => {
              const count = lecturesByGrade[grade]?.length || 0;
              const currentLevel = levels.find(l => l.name === selectedLevel);
              return (
                <motion.button
                  key={grade}
                  whileHover={{ y: -5, scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => setSelectedGrade(grade)}
                  className="bg-white rounded-3xl p-6 shadow-xl shadow-slate-200/50 border-2 border-slate-100 flex flex-col items-center justify-center gap-4 cursor-pointer group hover:border-transparent relative overflow-hidden text-left w-full"
                >
                  <div className={`absolute inset-0 bg-gradient-to-br ${currentLevel?.color} opacity-0 group-hover:opacity-10 transition-opacity duration-300`} />
                  <div className={`w-20 h-20 ${currentLevel?.bg} rounded-2xl flex items-center justify-center group-hover:scale-110 transition-transform duration-300 shadow-sm`}>
                    <Folder className={`w-10 h-10 ${currentLevel?.text}`} />
                  </div>
                  <div className="text-center relative z-10">
                    <h3 className="text-2xl font-black text-slate-800">Lớp {grade}</h3>
                    <p className="text-slate-500 font-medium mt-1 bg-slate-100 px-3 py-1 rounded-full text-sm">{count} tài liệu</p>
                  </div>
                </motion.button>
              );
            })}
          </motion.div>
        ) : (
          // Files View
          <motion.div
            key="files"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 20 }}
            className="space-y-8"
          >
            <div className="flex items-center gap-4">
              <button 
                onClick={() => setSelectedGrade(null)}
                className="p-3 bg-white rounded-2xl shadow-sm border border-slate-200 hover:bg-slate-50 hover:shadow-md transition-all text-slate-600"
              >
                <ArrowLeft className="w-6 h-6" />
              </button>
              <h2 className={`text-3xl font-black flex items-center gap-3 ${levels.find(l => l.name === selectedLevel)?.text}`}>
                <Folder className="w-10 h-10" />
                Thư mục Lớp {selectedGrade}
              </h2>
            </div>

            {/* Upload Zone */}
            <div 
              onDragOver={handleDragOver}
              onDragLeave={handleDragLeave}
              onDrop={handleDrop}
              onClick={() => !isUploading && fileInputRef.current?.click()}
              className={`relative overflow-hidden rounded-[2.5rem] border-4 border-dashed transition-all duration-300 cursor-pointer flex flex-col items-center justify-center p-12 ${
                isDragOver 
                  ? `border-${levels.find(l => l.name === selectedLevel)?.text.split('-')[1]}-500 bg-${levels.find(l => l.name === selectedLevel)?.text.split('-')[1]}-50/80 scale-[1.02]` 
                  : 'border-slate-200 bg-white hover:border-rose-300 hover:bg-slate-50/50 hover:shadow-2xl hover:shadow-rose-100/50'
              } ${isUploading ? 'opacity-70 pointer-events-none' : ''}`}
            >
              <div className="absolute inset-0 bg-grid-slate-100/[0.04] bg-[size:20px_20px]" />
              <input 
                type="file" 
                accept=".pptx,.pdf,.doc,.docx,video/*" 
                className="hidden" 
                ref={fileInputRef}
                onChange={handleFileUpload}
              />
              
              {isUploading ? (
                <motion.div 
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="flex flex-col items-center text-rose-600 relative z-10"
                >
                  <Loader2 className="w-20 h-20 animate-spin mb-6 drop-shadow-md" />
                  <p className="text-2xl font-black tracking-tight">Đang tải lên tài liệu...</p>
                  <p className="text-rose-500/80 font-medium mt-2">Vui lòng đợi trong giây lát</p>
                </motion.div>
              ) : (
                <div className="flex flex-col items-center text-slate-500 relative z-10">
                  <div className="w-24 h-24 bg-rose-50 rounded-full flex items-center justify-center mb-6 shadow-inner border-4 border-white">
                    <FileUp className="w-12 h-12 text-rose-500" />
                  </div>
                  <p className="text-2xl font-black text-slate-700 tracking-tight">Kéo thả file vào đây</p>
                  <p className="text-slate-500 font-medium mt-2">hoặc click để chọn file từ máy tính</p>
                  <div className="flex gap-3 mt-6">
                    <span className="px-4 py-1.5 bg-rose-50 text-rose-600 rounded-full text-sm font-bold border border-rose-100 shadow-sm">PowerPoint</span>
                    <span className="px-4 py-1.5 bg-blue-50 text-blue-600 rounded-full text-sm font-bold border border-blue-100 shadow-sm">Word/PDF</span>
                    <span className="px-4 py-1.5 bg-emerald-50 text-emerald-600 rounded-full text-sm font-bold border border-emerald-100 shadow-sm">Video</span>
                  </div>
                </div>
              )}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              <AnimatePresence>
                {(lecturesByGrade[selectedGrade] || []).map(lecture => (
                  <LectureCard
                    key={lecture.id}
                    lecture={lecture}
                    onDelete={() => handleDelete(lecture.id)}
                  />
                ))}
              </AnimatePresence>
              {(lecturesByGrade[selectedGrade] || []).length === 0 && (
                <div className="col-span-full p-12 text-center text-slate-500 font-medium border-2 border-dashed border-slate-200 rounded-3xl">
                  Chưa có tài liệu nào trong thư mục này.
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}

function LectureCard({ lecture, onDelete }: any) {
  const { title, type, url, thumbnail } = lecture;
  return (
    <motion.div
      layout
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.9 }}
      whileHover={{ y: -5 }}
      className="bg-white rounded-[2rem] overflow-hidden shadow-xl shadow-slate-200/50 border border-slate-100 group flex flex-col relative hover:shadow-2xl hover:shadow-rose-100/50 transition-all duration-300"
    >
      <button 
        onClick={(e) => { e.stopPropagation(); onDelete(); }}
        className="absolute top-4 right-4 z-20 p-2.5 bg-rose-500 text-white rounded-2xl opacity-0 group-hover:opacity-100 transition-all hover:bg-rose-600 shadow-xl hover:scale-110"
        title="Xóa tài liệu"
      >
        <Trash2 className="w-5 h-5" />
      </button>

      <div className="relative aspect-video overflow-hidden bg-slate-100 cursor-pointer">
        {type === 'video' ? (
          <div className="w-full h-full relative">
            <img src={thumbnail} alt={title} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" referrerPolicy="no-referrer" />
            <div className="absolute inset-0 bg-black/30 group-hover:bg-black/40 transition-colors flex items-center justify-center">
              <div className="w-16 h-16 bg-rose-500/90 backdrop-blur-md rounded-full flex items-center justify-center text-white shadow-2xl group-hover:scale-110 transition-transform">
                <PlayCircle className="w-8 h-8" />
              </div>
            </div>
            <div className="absolute top-4 left-4 bg-rose-500 text-white text-xs font-black px-3 py-1.5 rounded-xl shadow-lg z-10 flex items-center gap-1.5">
              <PlayCircle className="w-3.5 h-3.5" /> VIDEO
            </div>
          </div>
        ) : (
          <>
            <img src={thumbnail} alt={title} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" referrerPolicy="no-referrer" />
            <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center">
              <div className="w-16 h-16 bg-white/20 backdrop-blur-md rounded-full flex items-center justify-center text-white border border-white/30 shadow-2xl scale-0 group-hover:scale-100 duration-300 delay-100">
                {type === 'pptx' ? <FileUp className="w-8 h-8" /> : <FileText className="w-8 h-8" />}
              </div>
            </div>
            {type === 'pptx' ? (
              <div className="absolute top-4 left-4 bg-orange-500 text-white text-xs font-black px-3 py-1.5 rounded-xl shadow-lg z-10 flex items-center gap-1.5">
                <FileUp className="w-3.5 h-3.5" /> PPTX
              </div>
            ) : (
              <div className="absolute top-4 left-4 bg-blue-500 text-white text-xs font-black px-3 py-1.5 rounded-xl shadow-lg z-10 flex items-center gap-1.5">
                <FileText className="w-3.5 h-3.5" /> DOC/PDF
              </div>
            )}
          </>
        )}
      </div>
      <div className="p-6 flex-1 flex flex-col justify-between cursor-pointer bg-white relative z-10">
        <div>
          <h3 className="font-bold text-xl text-slate-800 line-clamp-2 leading-tight group-hover:text-rose-600 transition-colors">{title}</h3>
          <p className="text-slate-500 font-medium mt-3 flex items-center gap-2">
            <span className={`w-2 h-2 rounded-full ${type === 'video' ? 'bg-rose-500' : type === 'pptx' ? 'bg-orange-500' : 'bg-blue-500'}`}></span>
            {type === 'video' ? 'Video Bài giảng' : type === 'pptx' ? 'Bài giảng PowerPoint' : 'Tài liệu PDF/Word'}
          </p>
        </div>
      </div>
    </motion.div>
  );
}
