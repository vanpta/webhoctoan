import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Gamepad2, Timer, Trophy, Star, ArrowLeft, CheckCircle2, XCircle, ArrowRight, RefreshCw, Loader2, Zap, PlusCircle, Edit2, Trash2, X, Globe, Link as LinkIcon, ExternalLink } from 'lucide-react';
import confetti from 'canvas-confetti';
import { mockQuestions } from '../data/mockData';
import { calculateScoreSync, gradeShortAnswerWithAI, gradeWordAssociationWithAI } from '../utils/scoring';
import { FolderNavigation } from '../components/FolderNavigation';

const ICON_MAP: Record<string, any> = {
  Timer, Star, Gamepad2, Zap, Globe, LinkIcon
};

const INITIAL_GAMES = [
  {
    id: 'goldfish',
    title: 'Đại Chiến Não Cá Vàng',
    description: 'Thử thách trí nhớ ngắn hạn! Trả lời nhanh kẻo quên mất câu hỏi.',
    iconName: 'Timer',
    color: 'from-orange-400 to-rose-500',
    badge: '🐟 Não Cá Vàng',
    goodBadge: '🧠 Siêu Trí Tuệ',
    type: 'internal'
  },
  {
    id: 'guesser',
    title: 'Thánh Phán Bừa',
    description: 'Không biết đáp án? Cứ nhắm mắt chọn bừa xem nhân phẩm đến đâu!',
    iconName: 'Star',
    color: 'from-purple-400 to-rose-600',
    badge: '🎲 Bàn Tay Vàng',
    goodBadge: '🔮 Thần Đồng Tiên Tri',
    type: 'internal'
  },
  {
    id: 'racing',
    title: 'Đua Xe Lăn Lộn',
    description: 'Trả lời đúng để tăng tốc, trả lời sai thì xe lật! Cẩn thận nhé.',
    iconName: 'Gamepad2',
    color: 'from-emerald-400 to-teal-600',
    badge: '🐢 Rùa Bò',
    goodBadge: '🏎️ Quái Xế Tri Thức',
    type: 'internal'
  },
  {
    id: 'word-association',
    title: 'Nối Chữ Thần Tốc',
    description: 'Nhập ngay từ đầu tiên nảy ra trong đầu bạn khi thấy từ gốc! Trí tưởng tượng bay xa.',
    iconName: 'Zap',
    color: 'from-yellow-400 to-orange-500',
    badge: '🗣️ Máy Nói',
    goodBadge: '🧠 Bậc Thầy Ngôn Từ',
    type: 'internal'
  },
  {
    id: 'quizizz-demo',
    title: 'Quizizz: Toán Vui',
    description: 'Ôn tập toán học qua nền tảng Quizizz cực kỳ thú vị.',
    iconName: 'Globe',
    color: 'from-blue-400 to-cyan-500',
    badge: '🧮 Thợ Toán',
    goodBadge: '📐 Giáo Sư Toán',
    type: 'external',
    url: 'https://quizizz.com/join?gc=123456' // Demo link
  },
  {
    id: 'wordwall-demo',
    title: 'Wordwall: Nối Từ',
    description: 'Trò chơi nối từ vựng tiếng Anh trên Wordwall.',
    iconName: 'LinkIcon',
    color: 'from-pink-400 to-rose-500',
    badge: '🔤 Người Học Việc',
    goodBadge: '📝 Bách Khoa Toàn Thư',
    type: 'external',
    url: 'https://wordwall.net/play/1234/567/890' // Demo link
  }
];

// Utility function to play simple synthesized sounds
const playSound = (type: 'correct' | 'incorrect' | 'win') => {
  try {
    const AudioContext = window.AudioContext || (window as any).webkitAudioContext;
    if (!AudioContext) return;
    
    const ctx = new AudioContext();
    const osc = ctx.createOscillator();
    const gainNode = ctx.createGain();

    osc.connect(gainNode);
    gainNode.connect(ctx.destination);

    if (type === 'correct') {
      osc.type = 'sine';
      osc.frequency.setValueAtTime(523.25, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(1046.50, ctx.currentTime + 0.1);
      gainNode.gain.setValueAtTime(0.5, ctx.currentTime);
      gainNode.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.5);
      osc.start();
      osc.stop(ctx.currentTime + 0.5);
    } else if (type === 'incorrect') {
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(150, ctx.currentTime);
      gainNode.gain.setValueAtTime(0.3, ctx.currentTime);
      gainNode.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.3);
      osc.start();
      osc.stop(ctx.currentTime + 0.3);
    } else if (type === 'win') {
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(440, ctx.currentTime);
      osc.frequency.setValueAtTime(554.37, ctx.currentTime + 0.2);
      osc.frequency.setValueAtTime(659.25, ctx.currentTime + 0.4);
      gainNode.gain.setValueAtTime(0.5, ctx.currentTime);
      gainNode.gain.linearRampToValueAtTime(0.01, ctx.currentTime + 1);
      osc.start();
      osc.stop(ctx.currentTime + 1);
    }
  } catch (e) {
    console.error("Audio play failed", e);
  }
};

export default function Game() {
  const [selectedSchool, setSelectedSchool] = useState<any>(null);
  const [selectedClass, setSelectedClass] = useState<string | null>(null);
  const [games, setGames] = useState(INITIAL_GAMES);
  const [activeGame, setActiveGame] = useState<string | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);

  const [formData, setFormData] = useState({
    title: '',
    description: '',
    type: 'internal',
    url: '',
    color: 'from-blue-400 to-rose-500',
    iconName: 'Gamepad2'
  });

  const handleOpenModal = (game?: any) => {
    if (game) {
      setEditingId(game.id);
      setFormData({
        title: game.title,
        description: game.description,
        type: game.type,
        url: game.url || '',
        color: game.color,
        iconName: game.iconName
      });
    } else {
      setEditingId(null);
      setFormData({
        title: '',
        description: '',
        type: 'external',
        url: '',
        color: 'from-emerald-400 to-teal-500',
        iconName: 'Globe'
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
    if (editingId) {
      setGames(games.map(g => g.id === editingId ? { ...g, ...formData } : g));
    } else {
      const newId = `game-${Date.now()}`;
      setGames([...games, { 
        ...formData, 
        id: newId,
        badge: '🎮 Tân Binh',
        goodBadge: '👑 Cao Thủ'
      }]);
    }
    handleCloseModal();
  };

  const handleDelete = (id: string) => {
    setGames(games.filter(g => g.id !== id));
    setDeleteConfirmId(null);
  };

  if (activeGame) {
    const gameConfig = games.find(g => g.id === activeGame);
    return <PlayGame game={gameConfig} onBack={() => setActiveGame(null)} />;
  }

  return (
    <FolderNavigation
      title="Quản lí Game 🎮"
      subtitle="Tạo, chỉnh sửa và quản lý các trò chơi tương tác theo lớp"
      selectedSchool={selectedSchool}
      setSelectedSchool={setSelectedSchool}
      selectedClass={selectedClass}
      setSelectedClass={setSelectedClass}
    >
      <div className="space-y-8">
        <div className="flex justify-between items-end">
          <div>
            <h2 className="text-3xl font-extrabold text-slate-800 tracking-tight">Trò chơi {selectedClass}</h2>
            <p className="text-slate-500 mt-2 font-medium">Danh sách trò chơi của {selectedClass}</p>
          </div>
          <button 
            onClick={() => handleOpenModal()}
            className="flex items-center gap-2 px-6 py-3 bg-rose-700 text-white rounded-2xl font-bold hover:bg-rose-800 transition-colors shadow-lg shadow-rose-200"
          >
          <PlusCircle className="w-5 h-5" /> Thêm Game mới
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        <AnimatePresence>
          {games.map((game) => (
            <GameCard
              key={game.id}
              game={game}
              onEdit={() => handleOpenModal(game)}
              onDelete={() => setDeleteConfirmId(game.id)}
              onClick={() => setActiveGame(game.id)}
              deleteConfirmId={deleteConfirmId}
              onCancelDelete={() => setDeleteConfirmId(null)}
              onConfirmDelete={() => handleDelete(game.id)}
            />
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
                  {editingId ? 'Sửa thông tin Game' : 'Thêm Game mới'}
                </h2>
                <button 
                  onClick={handleCloseModal}
                  className="p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-xl transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <form onSubmit={handleSave} className="p-6 space-y-6 max-h-[70vh] overflow-y-auto">
                <div>
                  <label className="block text-sm font-bold text-slate-700 mb-2">Tên trò chơi</label>
                  <input 
                    type="text" 
                    required
                    value={formData.title}
                    onChange={e => setFormData({...formData, title: e.target.value})}
                    className="w-full px-4 py-3 rounded-xl border-2 border-slate-200 focus:border-rose-500 focus:ring-0 transition-colors font-medium"
                    placeholder="Nhập tên trò chơi..."
                  />
                </div>

                <div>
                  <label className="block text-sm font-bold text-slate-700 mb-2">Mô tả</label>
                  <textarea 
                    required
                    value={formData.description}
                    onChange={e => setFormData({...formData, description: e.target.value})}
                    className="w-full px-4 py-3 rounded-xl border-2 border-slate-200 focus:border-rose-500 focus:ring-0 transition-colors font-medium resize-none h-24"
                    placeholder="Mô tả ngắn gọn về trò chơi..."
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-bold text-slate-700 mb-2">Loại trò chơi</label>
                    <select 
                      value={formData.type}
                      onChange={e => setFormData({...formData, type: e.target.value})}
                      className="w-full px-4 py-3 rounded-xl border-2 border-slate-200 focus:border-rose-500 focus:ring-0 transition-colors font-medium text-slate-700 bg-white"
                    >
                      <option value="internal">Hệ thống (Internal)</option>
                      <option value="external">Liên kết ngoài (External)</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-bold text-slate-700 mb-2">Màu sắc</label>
                    <select 
                      value={formData.color}
                      onChange={e => setFormData({...formData, color: e.target.value})}
                      className="w-full px-4 py-3 rounded-xl border-2 border-slate-200 focus:border-rose-500 focus:ring-0 transition-colors font-medium text-slate-700 bg-white"
                    >
                      <option value="from-blue-400 to-rose-500">Xanh dương</option>
                      <option value="from-emerald-400 to-teal-500">Xanh ngọc</option>
                      <option value="from-orange-400 to-rose-500">Cam đỏ</option>
                      <option value="from-purple-400 to-pink-500">Tím hồng</option>
                      <option value="from-yellow-400 to-orange-500">Vàng cam</option>
                    </select>
                  </div>
                </div>

                {formData.type === 'external' && (
                  <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }}>
                    <label className="block text-sm font-bold text-slate-700 mb-2">Đường dẫn (URL)</label>
                    <input 
                      type="url" 
                      required
                      value={formData.url}
                      onChange={e => setFormData({...formData, url: e.target.value})}
                      className="w-full px-4 py-3 rounded-xl border-2 border-slate-200 focus:border-rose-500 focus:ring-0 transition-colors font-medium"
                      placeholder="https://quizizz.com/..."
                    />
                  </motion.div>
                )}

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
                    {editingId ? 'Lưu thay đổi' : 'Thêm Game'}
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

function GameCard({ game, onEdit, onDelete, onClick, deleteConfirmId, onCancelDelete, onConfirmDelete }: any) {
  const Icon = ICON_MAP[game.iconName] || Gamepad2;
  
  return (
    <motion.div
      layout
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.9 }}
      whileHover={{ y: -10, scale: 1.02 }}
      className="bg-white rounded-3xl p-8 shadow-xl shadow-slate-200/50 border border-slate-100 flex flex-col items-center text-center relative group overflow-hidden"
    >
      {/* Delete Confirmation Overlay */}
      <AnimatePresence>
        {deleteConfirmId === game.id && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 bg-white/95 backdrop-blur-sm z-20 flex flex-col items-center justify-center p-6 text-center"
          >
            <p className="text-slate-800 font-bold mb-4">Bạn có chắc chắn muốn xóa game này?</p>
            <div className="flex gap-3">
              <button 
                onClick={(e) => { e.stopPropagation(); onCancelDelete(); }} 
                className="px-4 py-2 bg-slate-100 text-slate-700 rounded-xl font-bold hover:bg-slate-200 transition-colors"
              >
                Hủy
              </button>
              <button 
                onClick={(e) => { e.stopPropagation(); onConfirmDelete(); }} 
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
          onClick={(e) => { e.stopPropagation(); onEdit(); }}
          className="p-2 bg-rose-50 text-rose-700 rounded-xl hover:bg-rose-100 transition-colors shadow-sm"
          title="Sửa"
        >
          <Edit2 className="w-4 h-4" />
        </button>
        <button 
          onClick={(e) => { e.stopPropagation(); onDelete(); }}
          className="p-2 bg-rose-50 text-rose-600 rounded-xl hover:bg-rose-100 transition-colors shadow-sm"
          title="Xóa"
        >
          <Trash2 className="w-4 h-4" />
        </button>
      </div>

      <div onClick={onClick} className="cursor-pointer flex flex-col items-center w-full h-full">
        <div className={`w-24 h-24 rounded-3xl bg-gradient-to-br ${game.color} flex items-center justify-center text-white shadow-lg mb-6 group-hover:rotate-12 transition-transform duration-300 relative`}>
          <Icon className="w-12 h-12" />
          {game.type === 'external' && (
            <div className="absolute -bottom-2 -right-2 bg-white text-rose-600 p-1.5 rounded-full shadow-md">
              <ExternalLink className="w-4 h-4" />
            </div>
          )}
        </div>
        <h3 className="text-2xl font-black text-slate-800 mb-4">{game.title}</h3>
        <p className="text-slate-600 font-medium leading-relaxed flex-1">{game.description}</p>
        <div className="w-full pt-6 mt-6 border-t border-slate-100">
          <button className="text-sm font-bold text-rose-700 uppercase tracking-wider group-hover:text-rose-800 flex items-center justify-center gap-2 w-full">
            {game.type === 'external' ? 'Mở liên kết' : 'Chơi ngay'} 🚀
          </button>
        </div>
      </div>
    </motion.div>
  );
}

function PlayGame({ game, onBack }: { game: any, onBack: () => void }) {
  const [questions, setQuestions] = useState<any[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [score, setScore] = useState(0); 
  const [userAnswer, setUserAnswer] = useState('');
  const [isAnswered, setIsAnswered] = useState(false);
  const [isCorrect, setIsCorrect] = useState<boolean | null>(null);
  const [isFinished, setIsFinished] = useState(false);
  const [isGrading, setIsGrading] = useState(false);
  const [feedback, setFeedback] = useState('');

  const initGame = () => {
    if (game.type === 'external') return;

    if (game.id === 'word-association') {
      const WORD_PROMPTS = ['Mặt trời', 'Biển', 'Gia đình', 'Tương lai', 'Hạnh phúc', 'Công nghệ', 'Sách', 'Âm nhạc', 'Thời gian', 'Ước mơ', 'Mưa', 'Mùa hè', 'Cà phê', 'Tình yêu', 'Bầu trời'];
      const shuffled = [...WORD_PROMPTS].sort(() => 0.5 - Math.random());
      setQuestions(shuffled.slice(0, 5).map(word => ({
        id: word,
        type: 'word-association',
        question: word,
      })));
    } else {
      const shuffled = [...mockQuestions].sort(() => 0.5 - Math.random());
      setQuestions(shuffled.slice(0, 5));
    }
    setCurrentIndex(0);
    setScore(0);
    setUserAnswer('');
    setIsAnswered(false);
    setIsFinished(false);
    setIsCorrect(null);
  };

  useEffect(() => {
    initGame();
  }, [game.id]);

  if (game.type === 'external') {
    const Icon = ICON_MAP[game.iconName] || Globe;
    return (
      <motion.div
        initial={{ opacity: 0, x: 20 }}
        animate={{ opacity: 1, x: 0 }}
        exit={{ opacity: 0, x: -20 }}
        className="max-w-6xl mx-auto space-y-6 h-[85vh] flex flex-col"
      >
        <div className="flex items-center justify-between bg-white p-4 rounded-2xl shadow-sm border border-slate-100 shrink-0">
          <button onClick={onBack} className="p-2 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-xl transition-colors">
            <ArrowLeft className="w-6 h-6" />
          </button>
          <div className="flex items-center gap-3">
            <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${game.color} flex items-center justify-center text-white`}>
              <Icon className="w-6 h-6" />
            </div>
            <h2 className="text-xl font-bold text-slate-800">{game.title}</h2>
          </div>
          <a 
            href={game.url} 
            target="_blank" 
            rel="noopener noreferrer"
            className="px-4 py-2 bg-rose-50 text-rose-700 rounded-xl font-bold hover:bg-rose-100 flex items-center gap-2"
          >
            Mở tab mới <ExternalLink className="w-4 h-4" />
          </a>
        </div>

        <div className="flex-1 bg-white rounded-3xl shadow-xl shadow-slate-200/50 border border-slate-100 overflow-hidden relative">
          <div className="absolute inset-0 flex items-center justify-center bg-slate-50 -z-10">
            <Loader2 className="w-8 h-8 text-slate-300 animate-spin" />
          </div>
          <iframe 
            src={game.url} 
            className="w-full h-full border-0" 
            allowFullScreen 
            title={game.title}
          />
        </div>
      </motion.div>
    );
  }

  if (questions.length === 0) return <div>Loading...</div>;

  const currentQuestion = questions[currentIndex];
  const progress = (currentIndex / 5) * 100;

  const handleAnswer = async (answer: string) => {
    if (isAnswered || isGrading) return;
    setUserAnswer(answer);
    setIsGrading(true);

    try {
      let isAnsCorrect = false;
      let aiFeedback = '';

      if (currentQuestion.type === 'word-association') {
        const result = await gradeWordAssociationWithAI(currentQuestion.question, answer);
        isAnsCorrect = result.score >= 5;
        aiFeedback = result.feedback;
      } else if (currentQuestion.type === 'short-answer') {
        const result = await gradeShortAnswerWithAI(currentQuestion.question, currentQuestion.correctAnswer, answer);
        isAnsCorrect = result.score >= 5;
        aiFeedback = result.feedback;
      } else {
        const qScore = calculateScoreSync(answer, currentQuestion.correctAnswer, currentQuestion.type);
        isAnsCorrect = qScore > 0;
        aiFeedback = isAnsCorrect ? 'Quá đỉnh!' : 'Ối giời ơi sai rồi!';
      }

      setIsCorrect(isAnsCorrect);
      if (isAnsCorrect) {
        setScore(prev => prev + 2); // 2 points per question
        playSound('correct');
        confetti({
          particleCount: 50,
          spread: 60,
          origin: { y: 0.8 },
          colors: ['#4ade80', '#3b82f6', '#facc15']
        });
      } else {
        playSound('incorrect');
      }
      
      setFeedback(aiFeedback);
      setIsAnswered(true);
    } finally {
      setIsGrading(false);
    }
  };

  const nextQuestion = () => {
    if (currentIndex < 4) {
      setCurrentIndex(prev => prev + 1);
      setUserAnswer('');
      setIsAnswered(false);
      setIsCorrect(null);
      setFeedback('');
    } else {
      setIsFinished(true);
      playSound('win');
      confetti({
        particleCount: 200,
        spread: 100,
        origin: { y: 0.5 },
        colors: ['#a855f7', '#ec4899', '#facc15']
      });
    }
  };

  if (isFinished) {
    const isGood = score >= 6; // 6/10 is passing
    const awardedBadge = isGood ? game.goodBadge : game.badge;

    return (
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        className="flex flex-col items-center justify-center min-h-[60vh] bg-white rounded-3xl shadow-2xl p-12 text-center relative overflow-hidden"
      >
        <div className={`absolute inset-0 opacity-10 bg-gradient-to-br ${game.color}`} />
        
        <Trophy className="w-32 h-32 text-yellow-400 mb-6 relative z-10" />
        <h1 className="text-5xl font-black text-slate-800 mb-4 relative z-10">Kết Thúc Game!</h1>
        <h2 className="text-3xl font-bold text-rose-700 mb-8 relative z-10">{game.title}</h2>
        
        <div className="bg-slate-50 p-8 rounded-3xl shadow-inner mb-8 relative z-10 w-full max-w-md">
          <p className="text-2xl text-slate-600 mb-4 font-medium">Tổng điểm:</p>
          <p className="text-6xl font-black text-slate-800 mb-6">{score} <span className="text-2xl text-slate-500">/ 10</span></p>
          
          <div className="pt-6 border-t border-slate-200">
            <p className="text-sm text-slate-500 uppercase tracking-wider font-bold mb-2">Huy hiệu nhận được</p>
            <div className="inline-block px-6 py-3 bg-white rounded-full shadow-md text-2xl font-bold text-slate-800 border-2 border-rose-100">
              {awardedBadge}
            </div>
          </div>
        </div>

        <div className="flex gap-4 relative z-10">
          <button
            onClick={onBack}
            className="flex items-center gap-3 px-8 py-4 bg-slate-100 text-slate-700 rounded-2xl font-bold text-xl hover:bg-slate-200 transition-all"
          >
            <ArrowLeft className="w-6 h-6" /> Chọn game khác
          </button>
          <button
            onClick={initGame}
            className={`flex items-center gap-3 px-8 py-4 bg-gradient-to-r ${game.color} text-white rounded-2xl font-bold text-xl hover:shadow-lg transition-all active:scale-95`}
          >
            <RefreshCw className="w-6 h-6" /> Chơi lại
          </button>
        </div>
      </motion.div>
    );
  }

  const Icon = ICON_MAP[game.iconName] || Gamepad2;

  return (
    <motion.div
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -20 }}
      className="max-w-4xl mx-auto space-y-8"
    >
      {/* Header */}
      <div className="flex items-center justify-between bg-white p-4 rounded-2xl shadow-sm border border-slate-100">
        <button onClick={onBack} className="p-2 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-xl transition-colors">
          <ArrowLeft className="w-6 h-6" />
        </button>
        <div className="flex items-center gap-3">
          <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${game.color} flex items-center justify-center text-white`}>
            <Icon className="w-6 h-6" />
          </div>
          <h2 className="text-xl font-bold text-slate-800">{game.title}</h2>
        </div>
        <div className="px-4 py-2 bg-rose-50 text-rose-700 rounded-xl font-bold">
          Điểm: {score}
        </div>
      </div>

      {/* Progress */}
      <div className="h-3 bg-slate-100 rounded-full overflow-hidden">
        <motion.div
          className={`h-full bg-gradient-to-r ${game.color}`}
          initial={{ width: 0 }}
          animate={{ width: `${progress}%` }}
          transition={{ duration: 0.5 }}
        />
      </div>

      {/* Question Card */}
      <div className="bg-white rounded-3xl p-8 shadow-xl shadow-slate-200/50 flex flex-col relative overflow-hidden">
        <div className="absolute top-0 right-0 w-32 h-32 bg-slate-50 rounded-bl-full -z-10" />
        
        <div className="flex justify-between items-center mb-6">
          <span className="px-4 py-1.5 bg-slate-100 text-slate-600 rounded-full text-sm font-bold uppercase tracking-wider">
            Câu {currentIndex + 1} / 5
          </span>
          <span className="text-emerald-600 font-bold bg-emerald-50 px-3 py-1 rounded-lg">+2 Điểm</span>
        </div>

        <h3 className="text-3xl font-extrabold text-slate-800 mb-8 leading-tight">
          {currentQuestion.type === 'word-association' ? (
            <span className="flex flex-col items-center justify-center gap-4 py-8">
              <span className="text-xl text-slate-500 font-medium">Từ khóa của bạn là:</span>
              <span className="text-6xl font-black text-rose-600 tracking-tight">"{currentQuestion.question}"</span>
            </span>
          ) : (
            currentQuestion.question
          )}
        </h3>

        <div className="flex-1 flex flex-col justify-center space-y-4">
          {currentQuestion.type === 'multiple-choice' && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {currentQuestion.options?.map((option: string, idx: number) => (
                <motion.button
                  key={idx}
                  whileHover={{ scale: isAnswered ? 1 : 1.02 }}
                  whileTap={{ scale: isAnswered ? 1 : 0.98 }}
                  onClick={() => handleAnswer(option)}
                  disabled={isAnswered}
                  className={`p-6 rounded-2xl text-left font-bold text-lg transition-all border-4 ${
                    isAnswered
                      ? option === currentQuestion.correctAnswer
                        ? 'bg-emerald-100 border-emerald-500 text-emerald-800'
                        : option === userAnswer
                        ? 'bg-rose-100 border-rose-500 text-rose-800'
                        : 'bg-slate-50 border-slate-200 text-slate-400 opacity-50'
                      : 'bg-white border-slate-100 text-slate-700 hover:border-rose-400 hover:bg-rose-50 shadow-sm'
                  }`}
                >
                  {option}
                </motion.button>
              ))}
            </div>
          )}

          {(currentQuestion.type === 'fill-in-blank' || currentQuestion.type === 'short-answer' || currentQuestion.type === 'word-association') && (
            <div className="space-y-4">
              {currentQuestion.type === 'short-answer' ? (
                <textarea
                  value={userAnswer}
                  onChange={(e) => setUserAnswer(e.target.value)}
                  disabled={isAnswered}
                  placeholder="Nhập câu trả lời của bạn..."
                  className="w-full p-6 rounded-2xl border-4 border-slate-100 focus:border-rose-400 focus:ring-0 text-lg font-medium resize-none h-40 bg-slate-50 disabled:opacity-70"
                />
              ) : (
                <input
                  type="text"
                  value={userAnswer}
                  onChange={(e) => setUserAnswer(e.target.value)}
                  disabled={isAnswered}
                  placeholder={currentQuestion.type === 'word-association' ? "Nhập từ đầu tiên bạn nghĩ đến..." : "Điền từ còn thiếu..."}
                  className="w-full p-6 rounded-2xl border-4 border-slate-100 focus:border-rose-400 focus:ring-0 text-2xl font-bold bg-slate-50 disabled:opacity-70 text-center"
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && userAnswer.trim() && !isGrading && !isAnswered) {
                      handleAnswer(userAnswer);
                    }
                  }}
                />
              )}
              {!isAnswered && (
                <button
                  onClick={() => handleAnswer(userAnswer)}
                  disabled={!userAnswer.trim() || isGrading}
                  className={`w-full py-4 bg-gradient-to-r ${game.color} text-white rounded-2xl font-bold text-xl hover:shadow-lg disabled:opacity-50 transition-all flex items-center justify-center gap-2`}
                >
                  {isGrading ? (
                    <><Loader2 className="w-6 h-6 animate-spin" /> Đang phán xét...</>
                  ) : (
                    'Chốt đơn!'
                  )}
                </button>
              )}
            </div>
          )}
        </div>

        {/* Feedback Area */}
        <AnimatePresence>
          {isAnswered && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className={`mt-8 p-6 rounded-2xl border-2 flex items-center justify-between ${
                isCorrect ? 'bg-emerald-50 border-emerald-200' : 'bg-rose-50 border-rose-200'
              }`}
            >
              <div className="flex items-center gap-4">
                {isCorrect ? (
                  <CheckCircle2 className="w-10 h-10 text-emerald-500" />
                ) : (
                  <XCircle className="w-10 h-10 text-rose-500" />
                )}
                <div>
                  <p className={`font-bold text-lg ${isCorrect ? 'text-emerald-700' : 'text-rose-700'}`}>
                    {feedback}
                  </p>
                  {!isCorrect && currentQuestion.type !== 'word-association' && (
                    <p className="text-slate-600 mt-1">Đáp án đúng: <span className="font-bold text-slate-800">{currentQuestion.correctAnswer}</span></p>
                  )}
                </div>
              </div>
              <button
                onClick={nextQuestion}
                className="px-6 py-3 bg-slate-800 text-white rounded-xl font-bold hover:bg-slate-900 transition-colors flex items-center gap-2"
              >
                Tiếp <ArrowRight className="w-5 h-5" />
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </motion.div>
  );
}
