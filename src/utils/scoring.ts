import { GoogleGenAI, Type } from '@google/genai';

export const calculateScoreSync = (userAnswer: string, correctAnswer: string, type: string) => {
  if (!userAnswer) return 0;

  if (type === 'multiple-choice' || type === 'fill-in-blank') {
    return userAnswer.trim().toLowerCase() === correctAnswer.trim().toLowerCase() ? 10 : 0;
  }

  return 0;
};

export const gradeWordAssociationWithAI = async (promptWord: string, userWord: string) => {
  try {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      // Fallback
      return { score: 10, feedback: 'Mock fallback: Vui lòng cấu hình GEMINI_API_KEY' };
    }

    const ai = new GoogleGenAI({ apiKey });
    const prompt = `Trò chơi "Liên kết từ" (Word Association).
Từ gốc: "${promptWord}"
Từ người chơi nhập: "${userWord}"

Hãy đánh giá xem từ người chơi nhập có liên quan hợp lý đến từ gốc không.
Nếu có liên quan (đồng nghĩa, trái nghĩa, cùng chủ đề, thường đi chung với nhau...), cho điểm 10.
Nếu hoàn toàn không liên quan hoặc vô nghĩa, cho điểm 0.
Giải thích ngắn gọn sự liên quan.`;

    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: prompt,
      config: {
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            score: {
              type: Type.NUMBER,
              description: 'Điểm số (0 hoặc 10)'
            },
            feedback: {
              type: Type.STRING,
              description: 'Giải thích ngắn gọn'
            }
          },
          required: ['score', 'feedback']
        }
      }
    });

    const result = JSON.parse(response.text || '{}');
    return {
      score: result.score || 0,
      feedback: result.feedback || 'Không thể lấy phản hồi từ AI.'
    };
  } catch (error) {
    console.error("AI Grading Error:", error);
    return {
      score: 0,
      feedback: 'Đã xảy ra lỗi khi chấm điểm bằng AI. Vui lòng thử lại sau.'
    };
  }
};

export const gradeShortAnswerWithAI = async (question: string, correctAnswer: string, userAnswer: string) => {
  try {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      // Fallback to mock if no API key
      const similarity = checkSimilarity(userAnswer, correctAnswer);
      let score = 0;
      if (similarity > 0.8) score = 10;
      else if (similarity > 0.5) score = 5;
      return {
        score,
        feedback: getAIFeedback(score) + ' (Mock fallback: Vui lòng cấu hình GEMINI_API_KEY để dùng AI thật)'
      };
    }

    const ai = new GoogleGenAI({ apiKey });
    const prompt = `Bạn là một giáo viên đang chấm điểm câu hỏi tự luận.
Câu hỏi: "${question}"
Đáp án chuẩn: "${correctAnswer}"
Câu trả lời của học sinh: "${userAnswer}"

Hãy chấm điểm câu trả lời của học sinh trên thang điểm 10.
Cung cấp phản hồi chi tiết, giải thích tại sao lại được điểm đó, chỉ ra lỗi sai (nếu có) và động viên học sinh. Phản hồi bằng tiếng Việt, thân thiện và dễ hiểu.`;

    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: prompt,
      config: {
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            score: {
              type: Type.NUMBER,
              description: 'Điểm số từ 0 đến 10'
            },
            feedback: {
              type: Type.STRING,
              description: 'Phản hồi chi tiết cho học sinh'
            }
          },
          required: ['score', 'feedback']
        }
      }
    });

    const result = JSON.parse(response.text || '{}');
    return {
      score: result.score || 0,
      feedback: result.feedback || 'Không thể lấy phản hồi từ AI.'
    };
  } catch (error) {
    console.error("AI Grading Error:", error);
    return {
      score: 0,
      feedback: 'Đã xảy ra lỗi khi chấm điểm bằng AI. Vui lòng thử lại sau.'
    };
  }
};

const checkSimilarity = (str1: string, str2: string) => {
  // Simple mock similarity check based on word overlap
  const words1 = str1.toLowerCase().split(' ');
  const words2 = str2.toLowerCase().split(' ');
  const intersection = words1.filter(word => words2.includes(word));
  return intersection.length / Math.max(words1.length, words2.length);
};

export const getAIFeedback = (score: number) => {
  if (score === 10) return 'Tuyệt vời! Câu trả lời của bạn rất chính xác và đầy đủ.';
  if (score >= 5) return 'Khá tốt! Bạn đã nắm được ý chính nhưng cần bổ sung thêm chi tiết.';
  return 'Chưa chính xác. Hãy xem lại kiến thức phần này nhé!';
};
