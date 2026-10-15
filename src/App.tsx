/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { Toaster } from 'sonner';
import Layout from './components/Layout';
import Dashboard from './pages/Dashboard';
import Classes from './pages/Classes';
import Accounts from './pages/Accounts';
import Lectures from './pages/Lectures';
import Exams from './pages/Exams';
import QuestionBank from './pages/QuestionBank';
import Assignments from './pages/Assignments';
import Game from './pages/Game';
import Notifications from './pages/Notifications';
import Grades from './pages/Grades';
import Reports from './pages/Reports';
import Quiz from './pages/Quiz'; // Keeping quiz just in case
import Chatbot from './components/Chatbot';

export default function App() {
  return (
    <BrowserRouter>
      <Toaster position="top-center" richColors />
      <Routes>
        <Route path="/" element={<Layout />}>
          <Route index element={<Dashboard />} />
          <Route path="classes" element={<Classes />} />
          <Route path="accounts" element={<Accounts />} />
          <Route path="lectures" element={<Lectures />} />
          <Route path="exams" element={<Exams />} />
          <Route path="question-bank" element={<QuestionBank />} />
          <Route path="assignments" element={<Assignments />} />
          <Route path="game" element={<Game />} />
          <Route path="notifications" element={<Notifications />} />
          <Route path="grades" element={<Grades />} />
          <Route path="reports" element={<Reports />} />
          <Route path="quiz" element={<Quiz />} />
        </Route>
      </Routes>
      <Chatbot />
    </BrowserRouter>
  );
}
