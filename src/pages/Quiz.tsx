import { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import confetti from 'canvas-confetti';
import { CheckCircle2, XCircle, ArrowRight, Trophy, RefreshCw, Loader2 } from 'lucide-react';
import { mockQuestions } from '../data/mockData';
import { calculateScoreSync, gradeShortAnswerWithAI } from '../utils/scoring';

// Utility function to play simple synthesized sounds
const playSound = (type: 'correct' | 'incorrect') => {
  try {
    const AudioContext = window.AudioContext || (window as any).webkitAudioContext;
    if (!AudioContext) return;
    
    const ctx = new AudioContext();
    const osc = ctx.createOscillator();
    const gainNode = ctx.createGain();

    osc.connect(gainNode);
    gainNode.connect(ctx.destination);

    if (type === 'correct') {
      // A pleasant "ding" (high pitch, quick fade)
      osc.type = 'sine';
      osc.frequency.setValueAtTime(523.25, ctx.currentTime); // C5
      osc.frequency.exponentialRampToValueAtTime(1046.50, ctx.currentTime + 0.1); // C6
      gainNode.gain.setValueAtTime(0.5, ctx.currentTime);
      gainNode.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.5);
      osc.start();
      osc.stop(ctx.currentTime + 0.5);
    } else {
      // A "buzz" (low pitch, sawtooth)
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(150, ctx.currentTime);
      gainNode.gain.setValueAtTime(0.3, ctx.currentTime);
      gainNode.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.3);
      osc.start();
      osc.stop(ctx.currentTime + 0.3);
    }
  } catch (e) {
    console.error("Audio play failed", e);
  }
};

export default function Quiz() {
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [userAnswer, setUserAnswer] = useState('');
  const [isAnswered, setIsAnswered] = useState(false);
  const [score, setScore] = useState(0);
  const [feedback, setFeedback] = useState('');
  const [isFinished, setIsFinished] = useState(false);
  const [isCorrect, setIsCorrect] = useState<boolean | null>(null);
  const [isGrading, setIsGrading] = useState(false);

  const currentQuestion = mockQuestions[currentQuestionIndex];
  const progress = ((currentQuestionIndex) / mockQuestions.length) * 100;

  const handleAnswer = async (answer: string) => {
    if (isAnswered || isGrading) return;
    setUserAnswer(answer);
    setIsGrading(true);

    try {
      let questionScore = 0;
      let aiFeedback = '';

      if (currentQuestion.type === 'short-answer') {
        const result = await gradeShortAnswerWithAI(currentQuestion.question, currentQuestion.correctAnswer, answer);
        questionScore = result.score;
        aiFeedback = result.feedback;
      } else {
        questionScore = calculateScoreSync(answer, currentQuestion.correctAnswer, currentQuestion.type);
        aiFeedback = questionScore > 0 ? 'Chính xác! Giỏi lắm!' : 'Sai rồi. Cố gắng lần sau nhé!';
      }

      const correct = questionScore >= 5; // Consider >= 5 as passing
      setIsCorrect(correct);
      setScore(prev => prev + questionScore);
      setFeedback(aiFeedback);
      setIsAnswered(true);

      if (correct) {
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
    } finally {
      setIsGrading(false);
    }
  };

  const nextQuestion = () => {
    if (currentQuestionIndex < mockQuestions.length - 1) {
      setCurrentQuestionIndex(prev => prev + 1);
      setUserAnswer('');
      setIsAnswered(false);
      setIsCorrect(null);
      setFeedback('');
    } else {
      setIsFinished(true);
      if (score >= 80) {
        playSound('correct');
        confetti({
          particleCount: 200,
          spread: 100,
          origin: { y: 0.5 },
          colors: ['#a855f7', '#ec4899', '#facc15']
        });
      }
    }
  };

  const restartQuiz = () => {
    setCurrentQuestionIndex(0);
    setUserAnswer('');
    setIsAnswered(false);
    setScore(0);
    setFeedback('');
    setIsFinished(false);
    setIsCorrect(null);
  };

  if (isFinished) {
    return (
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        className="flex flex-col items-center justify-center min-h-[60vh] bg-white rounded-3xl shadow-2xl p-12 text-center"
      >
        <Trophy className="w-32 h-32 text-yellow-400 mb-6" />
        <h1 className="text-5xl font-black text-slate-800 mb-4">Hoàn thành!</h1>
        <p className="text-2xl text-slate-600 mb-8 font-medium">Điểm của bạn: <span className="text-rose-600 font-bold">{score} / {mockQuestions.length * 10}</span></p>
        <button
          onClick={restartQuiz}
          className="flex items-center gap-3 px-8 py-4 bg-gradient-to-r from-rose-500 to-purple-600 text-white rounded-2xl font-bold text-xl hover:shadow-lg hover:shadow-rose-200 transition-all active:scale-95"
        >
          <RefreshCw className="w-6 h-6" /> Chơi lại
        </button>
      </motion.div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto space-y-8">
      {/* Header & Progress */}
      <div className="bg-white rounded-3xl p-6 shadow-lg flex items-center justify-between">
        <div className="flex-1 mr-8">
          <div className="flex justify-between mb-2 font-bold text-slate-600">
            <span>Câu hỏi {currentQuestionIndex + 1}/{mockQuestions.length}</span>
            <span className="text-rose-600">Điểm: {score}</span>
          </div>
          <div className="h-4 bg-slate-100 rounded-full overflow-hidden">
            <motion.div
              className="h-full bg-gradient-to-r from-rose-500 to-purple-500"
              initial={{ width: 0 }}
              animate={{ width: `${progress}%` }}
              transition={{ duration: 0.5 }}
            />
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Left: Question Area */}
        <motion.div
          key={currentQuestion.id}
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          className="bg-white rounded-3xl p-8 shadow-xl shadow-slate-200/50 flex flex-col"
        >
          <h2 className="text-3xl font-extrabold text-slate-800 mb-8 leading-tight">
            {currentQuestion.question}
          </h2>

          <div className="flex-1 flex flex-col justify-center space-y-4">
            {currentQuestion.type === 'multiple-choice' && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {currentQuestion.options?.map((option, idx) => (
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
                        : 'bg-white border-rose-100 text-slate-700 hover:border-rose-400 hover:bg-rose-50 shadow-sm'
                    }`}
                  >
                    {option}
                  </motion.button>
                ))}
              </div>
            )}

            {(currentQuestion.type === 'fill-in-blank' || currentQuestion.type === 'short-answer') && (
              <div className="space-y-4">
                {currentQuestion.type === 'short-answer' ? (
                  <textarea
                    value={userAnswer}
                    onChange={(e) => setUserAnswer(e.target.value)}
                    disabled={isAnswered}
                    placeholder="Nhập câu trả lời của bạn..."
                    className="w-full p-6 rounded-2xl border-4 border-rose-100 focus:border-rose-400 focus:ring-0 text-lg font-medium resize-none h-40 bg-slate-50 disabled:opacity-70"
                  />
                ) : (
                  <input
                    type="text"
                    value={userAnswer}
                    onChange={(e) => setUserAnswer(e.target.value)}
                    disabled={isAnswered}
                    placeholder="Điền từ còn thiếu..."
                    className="w-full p-6 rounded-2xl border-4 border-rose-100 focus:border-rose-400 focus:ring-0 text-2xl font-bold bg-slate-50 disabled:opacity-70 text-center"
                  />
                )}
                {!isAnswered && (
                  <button
                    onClick={() => handleAnswer(userAnswer)}
                    disabled={!userAnswer.trim() || isGrading}
                    className="w-full py-4 bg-rose-600 text-white rounded-2xl font-bold text-xl hover:bg-rose-700 disabled:opacity-50 transition-colors flex items-center justify-center gap-2"
                  >
                    {isGrading ? (
                      <><Loader2 className="w-6 h-6 animate-spin" /> Đang chấm điểm...</>
                    ) : (
                      'Gửi câu trả lời'
                    )}
                  </button>
                )}
              </div>
            )}
          </div>
        </motion.div>

        {/* Right: Answer & Explanation Panel */}
        <AnimatePresence mode="wait">
          {isAnswered ? (
            <motion.div
              initial={{ opacity: 0, x: 20, scale: 0.95 }}
              animate={{ opacity: 1, x: 0, scale: 1 }}
              exit={{ opacity: 0, x: 20 }}
              className={`rounded-3xl p-8 shadow-xl flex flex-col justify-between ${
                isCorrect ? 'bg-emerald-50 border-2 border-emerald-200' : 'bg-rose-50 border-2 border-rose-200'
              }`}
            >
              <div>
                <div className="flex items-center gap-4 mb-6">
                  {isCorrect ? (
                    <CheckCircle2 className="w-12 h-12 text-emerald-500" />
                  ) : (
                    <XCircle className="w-12 h-12 text-rose-500" />
                  )}
                  <h3 className={`text-3xl font-black ${isCorrect ? 'text-emerald-700' : 'text-rose-700'}`}>
                    {isCorrect ? 'Tuyệt vời!' : 'Chưa đúng rồi!'}
                  </h3>
                </div>
                
                <div className="bg-white/60 rounded-2xl p-6 mb-6">
                  <p className="text-lg font-bold text-slate-800 mb-2">Đáp án đúng:</p>
                  <p className="text-xl text-rose-700 font-extrabold">{currentQuestion.correctAnswer}</p>
                </div>

                <div className="bg-white/60 rounded-2xl p-6">
                  <p className="text-lg font-bold text-slate-800 mb-2">Giải thích / Nhận xét:</p>
                  <p className="text-lg text-slate-700 leading-relaxed">{feedback}</p>
                  <p className="text-md text-slate-600 mt-4 italic">{currentQuestion.explanation}</p>
                </div>
              </div>

              <button
                onClick={nextQuestion}
                className="mt-8 flex items-center justify-center gap-2 w-full py-5 bg-slate-800 text-white rounded-2xl font-bold text-xl hover:bg-slate-900 transition-colors shadow-lg"
              >
                Tiếp tục <ArrowRight className="w-6 h-6" />
              </button>
            </motion.div>
          ) : (
            <div className="hidden lg:flex flex-col items-center justify-center bg-slate-100 rounded-3xl border-4 border-dashed border-slate-200 p-8 text-center">
              <div className="w-24 h-24 bg-slate-200 rounded-full flex items-center justify-center mb-6">
                <span className="text-4xl">🤔</span>
              </div>
              <h3 className="text-2xl font-bold text-slate-400">Chọn một đáp án để xem kết quả</h3>
            </div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
