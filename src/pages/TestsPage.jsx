import React, { useEffect, useState } from 'react';
import { Plus, Trash2, HelpCircle, X, CheckCircle2 } from 'lucide-react';
import { apiFetch } from '../api';

export default function TestsPage() {
  const [tests, setTests] = useState([]);
  const [categories, setCategories] = useState([]);
  const [courses, setCourses] = useState([]);
  const [filterType, setFilterType] = useState('');
  const [showTestModal, setShowTestModal] = useState(false);
  const [testForm, setTestForm] = useState({
    title: '', category_id: '', course_id: '', test_type: 'mock_paid', duration_minutes: 60, total_marks: 100, negative_marking: 0.25, description: ''
  });

  // Questions modal
  const [activeTest, setActiveTest] = useState(null);
  const [questions, setQuestions] = useState([]);
  const [qForm, setQForm] = useState({
    subject: 'Quantitative Aptitude', topic: 'General', question_text: '',
    option_a: '', option_b: '', option_c: '', option_d: '', correct_option: 'A', solution: '', marks: 1
  });

  const loadData = async () => {
    const [tRes, cRes, crRes] = await Promise.all([
      apiFetch(`/tests?include_unpublished=1${filterType ? `&test_type=${filterType}` : ''}`),
      apiFetch('/categories'),
      apiFetch('/courses?include_unpublished=1')
    ]);
    setTests(tRes.tests || []);
    setCategories(cRes.categories || []);
    setCourses(crRes.courses || []);
  };

  useEffect(() => { loadData(); }, [filterType]);

  const createTest = async (e) => {
    e.preventDefault();
    await apiFetch('/tests', { method: 'POST', body: JSON.stringify(testForm) });
    setShowTestModal(false);
    setTestForm({ title: '', category_id: '', course_id: '', test_type: 'mock_paid', duration_minutes: 60, total_marks: 100, negative_marking: 0.25, description: '' });
    loadData();
  };

  const deleteTest = async (id) => {
    if (!confirm('Delete this test and all its questions?')) return;
    await apiFetch(`/tests/${id}`, { method: 'DELETE' });
    loadData();
  };

  const openQuestions = async (test) => {
    setActiveTest(test);
    const data = await apiFetch(`/tests/${test.id}`);
    setQuestions(data.questions || []);
  };

  const addQuestion = async (e) => {
    e.preventDefault();
    await apiFetch(`/tests/${activeTest.id}/questions`, {
      method: 'POST',
      body: JSON.stringify(qForm)
    });
    setQForm({
      subject: qForm.subject, topic: qForm.topic, question_text: '',
      option_a: '', option_b: '', option_c: '', option_d: '', correct_option: 'A', solution: '', marks: 1
    });
    openQuestions(activeTest);
    loadData();
  };

  const deleteQuestion = async (id) => {
    await apiFetch(`/questions/${id}`, { method: 'DELETE' });
    openQuestions(activeTest);
    loadData();
  };

  const typeLabel = (t) => ({
    mock_paid: 'Paid Mock Test',
    weekly_free: 'Free Weekly Test',
    daily_quiz: 'Daily Quiz'
  }[t] || t);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap bg-white p-1 rounded-xl border border-slate-200 shadow-xs">
          {[
            { id: '', label: 'All Tests' },
            { id: 'mock_paid', label: 'Paid Mock Tests' },
            { id: 'weekly_free', label: 'Weekly Tests' },
            { id: 'daily_quiz', label: 'Daily Quizzes' }
          ].map((t) => (
            <button
              key={t.id}
              onClick={() => setFilterType(t.id)}
              className={`px-3.5 py-2 rounded-lg text-sm font-medium transition cursor-pointer ${
                filterType === t.id
                  ? 'bg-gradient-to-r from-indigo-600 to-violet-600 text-white shadow-sm shadow-indigo-500/20'
                  : 'text-slate-600 hover:bg-slate-50'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        <button
          onClick={() => setShowTestModal(true)}
          className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 hover:opacity-95 text-white text-sm font-semibold shadow-md shadow-indigo-500/20 transition cursor-pointer"
        >
          <Plus className="w-4 h-4" /> Create Test / Quiz
        </button>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="bg-slate-50/70 border-b border-slate-200 text-xs text-slate-500 uppercase">
                <th className="px-5 py-3 font-medium">Test Title</th>
                <th className="px-5 py-3 font-medium">Type</th>
                <th className="px-5 py-3 font-medium">Duration / Marks</th>
                <th className="px-5 py-3 font-medium">Questions</th>
                <th className="px-5 py-3 font-medium">Attempts</th>
                <th className="px-5 py-3 font-medium text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {tests.map((t) => (
                <tr key={t.id} className="hover:bg-slate-50/70 transition">
                  <td className="px-5 py-3.5">
                    <div className="font-semibold text-slate-800">{t.title}</div>
                    <div className="text-xs text-slate-400">{t.category_name || 'All Categories'}</div>
                  </td>
                  <td className="px-5 py-3.5">
                    <span className="px-2.5 py-0.5 rounded-full text-xs font-medium bg-indigo-50 text-indigo-700">
                      {typeLabel(t.test_type)}
                    </span>
                  </td>
                  <td className="px-5 py-3.5 text-xs text-slate-600">
                    {t.duration_minutes} mins • {t.total_marks} marks (-{t.negative_marking})
                  </td>
                  <td className="px-5 py-3.5 font-semibold text-indigo-600">{t.question_count} Qs</td>
                  <td className="px-5 py-3.5 text-slate-600">{t.attempt_count}</td>
                  <td className="px-5 py-3.5 text-right">
                    <div className="flex items-center justify-end gap-2">
                      <button
                        onClick={() => openQuestions(t)}
                        className="px-3 py-1.5 rounded-lg bg-indigo-50 hover:bg-indigo-100 text-indigo-700 text-xs font-semibold flex items-center gap-1 transition cursor-pointer"
                      >
                        <HelpCircle className="w-3.5 h-3.5" /> Questions
                      </button>
                      <button onClick={() => deleteTest(t.id)} className="text-rose-500 hover:bg-rose-50 p-1.5 rounded-lg transition cursor-pointer">
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Create Test Modal */}
      {showTestModal && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-xs z-50 flex items-center justify-center p-4">
          <form onSubmit={createTest} className="bg-white rounded-2xl border border-slate-200 shadow-2xl max-w-md w-full p-6 space-y-4">
            <div className="flex justify-between items-center">
              <h3 className="font-bold text-lg text-slate-900">Create Test / Quiz</h3>
              <button type="button" onClick={() => setShowTestModal(false)} className="p-1 rounded-lg hover:bg-slate-100 text-slate-400 hover:text-slate-600 cursor-pointer"><X className="w-5 h-5" /></button>
            </div>
            <input type="text" required placeholder="Test Title" value={testForm.title} onChange={(e) => setTestForm({ ...testForm, title: e.target.value })} className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 outline-none transition" />
            <div className="grid grid-cols-2 gap-3">
              <select value={testForm.test_type} onChange={(e) => setTestForm({ ...testForm, test_type: e.target.value })} className="px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm bg-white focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 outline-none transition">
                <option value="mock_paid">Paid Mock Test</option>
                <option value="weekly_free">Free Weekly Test</option>
                <option value="daily_quiz">Daily Quiz</option>
              </select>
              <select value={testForm.category_id} onChange={(e) => setTestForm({ ...testForm, category_id: e.target.value })} className="px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm bg-white focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 outline-none transition">
                <option value="">All Categories</option>
                {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
            </div>
            <select value={testForm.course_id} onChange={(e) => setTestForm({ ...testForm, course_id: e.target.value })} className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm bg-white focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 outline-none transition">
              <option value="">No Specific Course (Standalone Test / Quiz)</option>
              {courses.map((c) => <option key={c.id} value={c.id}>Course: {c.title}</option>)}
            </select>
            <div className="grid grid-cols-3 gap-3">
              <div>
                <label className="text-xs font-medium text-slate-500 mb-1 block">Minutes</label>
                <input type="number" value={testForm.duration_minutes} onChange={(e) => setTestForm({ ...testForm, duration_minutes: e.target.value })} className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 outline-none transition" />
              </div>
              <div>
                <label className="text-xs font-medium text-slate-500 mb-1 block">Total Marks</label>
                <input type="number" value={testForm.total_marks} onChange={(e) => setTestForm({ ...testForm, total_marks: e.target.value })} className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 outline-none transition" />
              </div>
              <div>
                <label className="text-xs font-medium text-slate-500 mb-1 block">Negative</label>
                <input type="number" step="0.05" value={testForm.negative_marking} onChange={(e) => setTestForm({ ...testForm, negative_marking: e.target.value })} className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 outline-none transition" />
              </div>
            </div>
            <textarea placeholder="Description" rows={2} value={testForm.description} onChange={(e) => setTestForm({ ...testForm, description: e.target.value })} className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 outline-none transition" />
            <button type="submit" className="w-full py-2.5 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 hover:opacity-95 text-white font-semibold text-sm shadow-md shadow-indigo-500/20 transition cursor-pointer">
              Create Test
            </button>
          </form>
        </div>
      )}

      {/* Manage Questions Modal */}
      {activeTest && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-xs z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl max-w-3xl w-full p-6 space-y-5 max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center">
              <div>
                <h3 className="font-bold text-lg text-slate-900">{activeTest.title}</h3>
                <p className="text-xs text-slate-500">{questions.length} Questions uploaded</p>
              </div>
              <button onClick={() => setActiveTest(null)} className="p-1 rounded-lg hover:bg-slate-100 text-slate-400 hover:text-slate-600 cursor-pointer"><X className="w-5 h-5" /></button>
            </div>

            <form onSubmit={addQuestion} className="bg-slate-50 p-4 rounded-xl border border-slate-200 space-y-3">
              <div className="grid grid-cols-3 gap-3">
                <input type="text" placeholder="Subject" value={qForm.subject} onChange={(e) => setQForm({ ...qForm, subject: e.target.value })} className="px-3.5 py-2 rounded-xl border border-slate-200 bg-white text-sm focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 outline-none transition" />
                <input type="text" placeholder="Topic" value={qForm.topic} onChange={(e) => setQForm({ ...qForm, topic: e.target.value })} className="px-3.5 py-2 rounded-xl border border-slate-200 bg-white text-sm focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 outline-none transition" />
                <input type="number" step="0.5" placeholder="Marks" value={qForm.marks} onChange={(e) => setQForm({ ...qForm, marks: e.target.value })} className="px-3.5 py-2 rounded-xl border border-slate-200 bg-white text-sm focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 outline-none transition" />
              </div>
              <textarea required placeholder="Enter Question Text..." rows={2} value={qForm.question_text} onChange={(e) => setQForm({ ...qForm, question_text: e.target.value })} className="w-full px-3.5 py-2 rounded-xl border border-slate-200 bg-white text-sm focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 outline-none transition" />
              <div className="grid grid-cols-2 gap-3">
                <input type="text" required placeholder="Option A" value={qForm.option_a} onChange={(e) => setQForm({ ...qForm, option_a: e.target.value })} className="px-3.5 py-2 rounded-xl border border-slate-200 bg-white text-sm focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 outline-none transition" />
                <input type="text" required placeholder="Option B" value={qForm.option_b} onChange={(e) => setQForm({ ...qForm, option_b: e.target.value })} className="px-3.5 py-2 rounded-xl border border-slate-200 bg-white text-sm focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 outline-none transition" />
                <input type="text" required placeholder="Option C" value={qForm.option_c} onChange={(e) => setQForm({ ...qForm, option_c: e.target.value })} className="px-3.5 py-2 rounded-xl border border-slate-200 bg-white text-sm focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 outline-none transition" />
                <input type="text" required placeholder="Option D" value={qForm.option_d} onChange={(e) => setQForm({ ...qForm, option_d: e.target.value })} className="px-3.5 py-2 rounded-xl border border-slate-200 bg-white text-sm focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 outline-none transition" />
              </div>
              <div className="grid grid-cols-3 gap-3">
                <select value={qForm.correct_option} onChange={(e) => setQForm({ ...qForm, correct_option: e.target.value })} className="px-3.5 py-2 rounded-xl border border-slate-200 bg-white text-sm font-medium focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 outline-none transition">
                  <option value="A">Correct: Option A</option>
                  <option value="B">Correct: Option B</option>
                  <option value="C">Correct: Option C</option>
                  <option value="D">Correct: Option D</option>
                </select>
                <input type="text" placeholder="Detailed Solution / Explanation" value={qForm.solution} onChange={(e) => setQForm({ ...qForm, solution: e.target.value })} className="col-span-2 px-3.5 py-2 rounded-xl border border-slate-200 bg-white text-sm focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 outline-none transition" />
              </div>
              <button type="submit" className="px-4 py-2 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 hover:opacity-95 text-white text-xs font-semibold shadow-sm shadow-indigo-500/20 transition cursor-pointer">
                + Add Question
              </button>
            </form>

            <div className="space-y-3">
              {questions.map((q, idx) => (
                <div key={q.id} className="p-4 rounded-xl border border-slate-200 bg-white flex justify-between gap-4">
                  <div className="space-y-1.5 text-sm">
                    <div className="font-medium text-slate-900">Q{idx + 1}. {q.question_text}</div>
                    <div className="grid grid-cols-2 gap-x-6 gap-y-1 text-xs text-slate-600">
                      {['A', 'B', 'C', 'D'].map((opt) => (
                        <div key={opt} className={`flex items-center gap-1 ${q.correct_option === opt ? 'text-emerald-700 font-semibold' : ''}`}>
                          {q.correct_option === opt && <CheckCircle2 className="w-3.5 h-3.5" />}
                          <span>{opt}) {q[`option_${opt.toLowerCase()}`]}</span>
                        </div>
                      ))}
                    </div>
                    {q.solution && <div className="text-xs text-slate-500 bg-slate-50 border border-slate-100 p-2.5 rounded-lg mt-1">Solution: {q.solution}</div>}
                  </div>
                  <button onClick={() => deleteQuestion(q.id)} className="text-rose-500 hover:bg-rose-50 p-1.5 rounded-lg h-fit transition cursor-pointer">
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
