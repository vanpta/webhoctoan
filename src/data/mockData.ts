export const mockQuestions = [
  {
    id: 1,
    type: 'multiple-choice',
    question: 'Thủ đô của Việt Nam là gì?',
    options: ['Hồ Chí Minh', 'Hà Nội', 'Đà Nẵng', 'Hải Phòng'],
    correctAnswer: 'Hà Nội',
    explanation: 'Hà Nội là thủ đô của nước Cộng hòa Xã hội chủ nghĩa Việt Nam.',
  },
  {
    id: 2,
    type: 'multiple-choice',
    question: 'Hành tinh nào gần Mặt Trời nhất?',
    options: ['Sao Kim', 'Sao Hỏa', 'Sao Thủy', 'Trái Đất'],
    correctAnswer: 'Sao Thủy',
    explanation: 'Sao Thủy là hành tinh nhỏ nhất và gần Mặt Trời nhất trong Hệ Mặt Trời.',
  },
  {
    id: 3,
    type: 'fill-in-blank',
    question: 'Nước sôi ở ___ độ C (trong điều kiện áp suất tiêu chuẩn).',
    correctAnswer: '100',
    explanation: 'Ở áp suất khí quyển tiêu chuẩn, nước sôi ở 100 độ C.',
  },
  {
    id: 4,
    type: 'short-answer',
    question: 'Hãy giải thích ngắn gọn hiện tượng quang hợp ở thực vật.',
    correctAnswer: 'Quang hợp là quá trình thực vật sử dụng ánh sáng mặt trời để tổng hợp chất hữu cơ từ CO2 và nước.',
    explanation: 'Quang hợp giúp cây xanh tạo ra thức ăn và giải phóng oxy.',
  },
  {
    id: 5,
    type: 'multiple-choice',
    question: 'Ai là tác giả của Truyện Kiều?',
    options: ['Nguyễn Trãi', 'Nguyễn Du', 'Hồ Xuân Hương', 'Đoàn Thị Điểm'],
    correctAnswer: 'Nguyễn Du',
    explanation: 'Truyện Kiều (Đoạn trường tân thanh) là kiệt tác của đại thi hào Nguyễn Du.',
  },
  {
    id: 6,
    type: 'fill-in-blank',
    question: 'Châu lục lớn nhất thế giới là châu ___.',
    correctAnswer: 'Á',
    explanation: 'Châu Á là châu lục lớn nhất và đông dân nhất thế giới.',
  },
  {
    id: 7,
    type: 'multiple-choice',
    question: 'Đại dương nào lớn nhất thế giới?',
    options: ['Ấn Độ Dương', 'Đại Tây Dương', 'Bắc Băng Dương', 'Thái Bình Dương'],
    correctAnswer: 'Thái Bình Dương',
    explanation: 'Thái Bình Dương bao phủ hơn 30% bề mặt Trái Đất.',
  },
  {
    id: 8,
    type: 'short-answer',
    question: 'Định luật 3 Newton phát biểu như thế nào?',
    correctAnswer: 'Khi một vật tác dụng lực lên vật kia, vật kia cũng tác dụng một lực ngược lại cùng độ lớn.',
    explanation: 'Mọi lực tác dụng đều có phản lực cùng phương, ngược chiều và cùng độ lớn.',
  },
  {
    id: 9,
    type: 'multiple-choice',
    question: 'Ngôn ngữ lập trình nào phổ biến nhất để phát triển web frontend?',
    options: ['Python', 'Java', 'JavaScript', 'C++'],
    correctAnswer: 'JavaScript',
    explanation: 'JavaScript là ngôn ngữ cốt lõi của web frontend.',
  },
  {
    id: 10,
    type: 'fill-in-blank',
    question: 'Công thức hóa học của nước là ___.',
    correctAnswer: 'H2O',
    explanation: 'Mỗi phân tử nước gồm 2 nguyên tử Hydro và 1 nguyên tử Oxy.',
  },
];

export const mockStudents = [
  { id: 1, name: 'Nguyễn Văn A', score: 95, rank: 1, badges: ['🏆', '⭐', '🔥'] },
  { id: 2, name: 'Trần Thị B', score: 88, rank: 2, badges: ['⭐', '🔥'] },
  { id: 3, name: 'Lê Văn C', score: 82, rank: 3, badges: ['⭐'] },
  { id: 4, name: 'Phạm Thị D', score: 75, rank: 4, badges: [] },
  { id: 5, name: 'Hoàng Văn E', score: 60, rank: 5, badges: [] },
];

export const mockAssignments = [
  { id: 1, title: 'Bài tập Toán - Đại số', dueDate: '2026-03-30', status: 'pending', assignedTo: ['all'] },
  { id: 2, title: 'Bài tập Ngữ Văn - Truyện Kiều', dueDate: '2026-03-25', status: 'completed', assignedTo: ['all'] },
  { id: 3, title: 'Bài tập Vật Lý - Động lực học', dueDate: '2026-04-05', status: 'pending', assignedTo: ['Nguyễn Văn A'] },
];

export const mockLeaderboard = [
  { id: 1, name: 'Nguyễn Văn A', points: 1500 },
  { id: 2, name: 'Trần Thị B', points: 1200 },
  { id: 3, name: 'Lê Văn C', points: 900 },
];

export const mockUsers = [
  { id: 1, username: 'admin', fullName: 'Quản trị viên', role: 'admin', email: 'admin@school.edu.vn', status: 'active' },
  { id: 2, username: 'gv_hoa', fullName: 'Nguyễn Thị Hoa', role: 'teacher', email: 'hoa.nt@school.edu.vn', status: 'active' },
  { id: 3, username: 'hs_vana', fullName: 'Nguyễn Văn A', role: 'student', email: 'vana@student.edu.vn', status: 'active' },
  { id: 4, username: 'hs_thib', fullName: 'Trần Thị B', role: 'student', email: 'thib@student.edu.vn', status: 'active' },
  { id: 5, username: 'ph_vana', fullName: 'Nguyễn Văn Phụ Huynh', role: 'parent', email: 'phuhuynh.vana@gmail.com', status: 'active' },
];

export const mockExams = [
  {
    id: 1,
    title: 'Đề kiểm tra giữa học kì II',
    subject: 'Toán',
    grade: '6',
    category: 'Ôn tập giữa HKII',
    duration: 90,
    academicYear: '2025 - 2026',
    examCode: '601',
    status: 'published',
    createdAt: '2026-03-20',
  }
];
