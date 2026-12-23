import React, { useEffect, useState } from 'react';
import { Search, ShieldCheck, ShieldOff, Bell, Send, X, CheckCircle } from 'lucide-react';
import { apiFetch } from '../api';
import Modal from '../components/Modal';

export default function StudentsPage() {
  const [subTab, setSubTab] = useState('students'); // 'students' | 'orders' | 'notifications' | 'tickets'
  const [students, setStudents] = useState([]);
  const [orders, setOrders] = useState([]);
  const [courses, setCourses] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [tickets, setTickets] = useState([]);
  const [search, setSearch] = useState('');

  // Manage Student Access Modal
  const [selectedStudent, setSelectedStudent] = useState(null);
  const [studentDetail, setStudentDetail] = useState(null);
  const [grantCourseId, setGrantCourseId] = useState('');

  // Push Notification Form
  const [notifForm, setNotifForm] = useState({ title: '', message: '', target_type: 'all' });

  const loadAll = async () => {
    const [sRes, oRes, cRes, nRes, tRes] = await Promise.all([
      apiFetch(`/admin/students${search ? `?search=${encodeURIComponent(search)}` : ''}`),
      apiFetch('/admin/orders'),
      apiFetch('/courses?include_unpublished=1'),
      apiFetch('/admin/notifications'),
      apiFetch('/admin/tickets')
    ]);
    setStudents(sRes.students || []);
    setOrders(oRes.orders || []);
    setCourses(cRes.courses || []);
    setNotifications(nRes.notifications || []);
    setTickets(tRes.tickets || []);
  };

  useEffect(() => { loadAll(); }, [search]);

  const openStudentModal = async (student) => {
    setSelectedStudent(student);
    const detail = await apiFetch(`/admin/students/${student.id}`);
    setStudentDetail(detail);
    if (courses.length > 0) setGrantCourseId(String(courses[0].id));
  };

  const grantAccess = async () => {
    if (!grantCourseId) return;
    await apiFetch('/admin/enrollments/grant', {
      method: 'POST',
      body: JSON.stringify({ user_id: selectedStudent.id, course_id: grantCourseId })
    });
    openStudentModal(selectedStudent);
    loadAll();
  };

  const revokeAccess = async (courseId) => {
    await apiFetch('/admin/enrollments/revoke', {
      method: 'POST',
      body: JSON.stringify({ user_id: selectedStudent.id, course_id: courseId })
    });
    openStudentModal(selectedStudent);
    loadAll();
  };

  const updateOrderStatus = async (orderId, status) => {
    await apiFetch(`/admin/orders/${orderId}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ status })
    });
    loadAll();
  };

  const sendNotification = async (e) => {
    e.preventDefault();
    await apiFetch('/admin/notifications', {
      method: 'POST',
      body: JSON.stringify(notifForm)
    });
    setNotifForm({ title: '', message: '', target_type: 'all' });
    loadAll();
  };

  const resolveTicket = async (id) => {
    const reply = prompt('Enter reply for student:');
    if (reply === null) return;
    await apiFetch(`/admin/tickets/${id}`, {
      method: 'PATCH',
      body: JSON.stringify({ admin_reply: reply, status: 'resolved' })
    });
    loadAll();
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap bg-white p-1 rounded-xl border border-slate-200 shadow-xs">
          {[
            { id: 'students', label: 'Registered Students' },
            { id: 'orders', label: 'Orders & Transactions' },
            { id: 'notifications', label: 'Push Notifications' },
            { id: 'tickets', label: 'Support Tickets' }
          ].map((t) => (
            <button
              key={t.id}
              onClick={() => setSubTab(t.id)}
              className={`px-3.5 py-2 rounded-lg text-sm font-medium transition cursor-pointer ${
                subTab === t.id
                  ? 'bg-gradient-to-r from-indigo-600 to-violet-600 text-white shadow-sm shadow-indigo-500/20'
                  : 'text-slate-600 hover:bg-slate-50'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        {subTab === 'students' && (
          <div className="relative w-64">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
            <input
              type="text"
              placeholder="Search name, email, phone..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-9 pr-3.5 py-2.5 rounded-xl border border-slate-200 bg-white shadow-xs text-sm focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 outline-none transition"
            />
          </div>
        )}
      </div>

      {/* Students Table */}
      {subTab === 'students' && (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="bg-slate-50/70 border-b border-slate-200 text-xs text-slate-500 uppercase">
                  <th className="px-5 py-3 font-medium">Student</th>
                  <th className="px-5 py-3 font-medium">Exam Goal</th>
                  <th className="px-5 py-3 font-medium">Enrolled Courses</th>
                  <th className="px-5 py-3 font-medium">Tests Taken</th>
                  <th className="px-5 py-3 font-medium text-right">Course Access</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {students.map((s) => (
                  <tr key={s.id} className="hover:bg-slate-50/70 transition">
                    <td className="px-5 py-3.5">
                      <div className="font-semibold text-slate-800">{s.name}</div>
                      <div className="text-xs text-slate-400">{s.email} {s.phone ? `• ${s.phone}` : ''}</div>
                    </td>
                    <td className="px-5 py-3.5 text-xs text-slate-600">{s.exam_category}</td>
                    <td className="px-5 py-3.5 font-semibold text-indigo-600">{s.enrolled_courses_count}</td>
                    <td className="px-5 py-3.5 text-slate-600">{s.test_attempts_count}</td>
                    <td className="px-5 py-3.5 text-right">
                      <button
                        onClick={() => openStudentModal(s)}
                        className="px-3 py-1.5 rounded-lg bg-indigo-50 hover:bg-indigo-100 text-indigo-700 text-xs font-semibold transition cursor-pointer"
                      >
                        Manage Access
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Orders Table */}
      {subTab === 'orders' && (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="bg-slate-50/70 border-b border-slate-200 text-xs text-slate-500 uppercase">
                  <th className="px-5 py-3 font-medium">Transaction ID</th>
                  <th className="px-5 py-3 font-medium">Student</th>
                  <th className="px-5 py-3 font-medium">Course</th>
                  <th className="px-5 py-3 font-medium">Amount</th>
                  <th className="px-5 py-3 font-medium">Status</th>
                  <th className="px-5 py-3 font-medium text-right">Control</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {orders.map((o) => (
                  <tr key={o.id} className="hover:bg-slate-50/70 transition">
                    <td className="px-5 py-3.5 font-mono text-xs text-slate-600">{o.transaction_id}</td>
                    <td className="px-5 py-3.5">
                      <div className="font-medium text-slate-800">{o.student_name}</div>
                      <div className="text-xs text-slate-400">{o.student_email}</div>
                    </td>
                    <td className="px-5 py-3.5 text-slate-700">{o.course_title}</td>
                    <td className="px-5 py-3.5 font-semibold text-slate-900">₹{o.amount}</td>
                    <td className="px-5 py-3.5">
                      <span className={`px-2.5 py-0.5 rounded-full text-xs font-medium ${
                        o.status === 'paid' ? 'bg-emerald-50 text-emerald-700' : 'bg-rose-50 text-rose-700'
                      }`}>
                        {o.status}
                      </span>
                    </td>
                    <td className="px-5 py-3.5 text-right">
                      {o.status === 'paid' ? (
                        <button onClick={() => updateOrderStatus(o.id, 'revoked')} className="text-xs font-medium text-rose-600 hover:underline cursor-pointer">
                          Revoke
                        </button>
                      ) : (
                        <button onClick={() => updateOrderStatus(o.id, 'paid')} className="text-xs font-medium text-emerald-600 hover:underline cursor-pointer">
                          Restore
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Push Notifications */}
      {subTab === 'notifications' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <form onSubmit={sendNotification} className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs space-y-4 h-fit">
            <h3 className="text-sm font-semibold text-slate-800 flex items-center gap-2">
              <Bell className="w-4 h-4 text-indigo-600" /> Send Push Notification
            </h3>
            <input type="text" required placeholder="Notification Title" value={notifForm.title} onChange={(e) => setNotifForm({ ...notifForm, title: e.target.value })} className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 outline-none transition" />
            <textarea required placeholder="Message body..." rows={3} value={notifForm.message} onChange={(e) => setNotifForm({ ...notifForm, message: e.target.value })} className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 outline-none transition" />
            <button type="submit" className="w-full py-2.5 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 hover:opacity-95 text-white text-sm font-semibold shadow-md shadow-indigo-500/20 flex items-center justify-center gap-2 transition cursor-pointer">
              <Send className="w-4 h-4" /> Broadcast to Students
            </button>
          </form>

          <div className="lg:col-span-2 bg-white rounded-2xl border border-slate-200 shadow-xs divide-y divide-slate-100">
            {notifications.map((n) => (
              <div key={n.id} className="p-4 px-5">
                <div className="flex justify-between items-center gap-2">
                  <div className="font-semibold text-slate-800 text-sm">{n.title}</div>
                  <div className="text-xs text-slate-400">{new Date(n.created_at).toLocaleString()}</div>
                </div>
                <p className="text-xs text-slate-600 mt-1">{n.message}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Support Tickets */}
      {subTab === 'tickets' && (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-xs divide-y divide-slate-100">
          {tickets.length === 0 && <div className="p-6 text-center text-sm text-slate-400">No support tickets</div>}
          {tickets.map((t) => (
            <div key={t.id} className="p-5 flex items-start justify-between gap-4">
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-semibold text-slate-800 text-sm">{t.subject}</span>
                  <span className={`px-2.5 py-0.5 rounded-full text-[11px] font-medium ${
                    t.status === 'resolved' ? 'bg-emerald-50 text-emerald-700' : 'bg-amber-50 text-amber-700'
                  }`}>{t.status}</span>
                </div>
                <div className="text-xs text-slate-400 mt-0.5">From: {t.student_name} ({t.student_email})</div>
                <p className="text-sm text-slate-600 mt-2">{t.message}</p>
                {t.admin_reply && (
                  <div className="mt-2 text-xs bg-slate-50 border border-slate-100 p-2.5 rounded-lg text-slate-700">
                    <strong>Admin Reply:</strong> {t.admin_reply}
                  </div>
                )}
              </div>
              {t.status === 'open' && (
                <button onClick={() => resolveTicket(t.id)} className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold flex items-center gap-1 shrink-0 transition cursor-pointer">
                  <CheckCircle className="w-3.5 h-3.5" /> Reply & Resolve
                </button>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Manage Student Course Access Modal */}
      {selectedStudent && studentDetail && (
        <Modal onClose={() => {
          setSelectedStudent(null);
          setStudentDetail(null);
        }}>
          <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl max-w-lg w-full p-6 space-y-5 max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center">
              <div>
                <h3 className="font-bold text-lg text-slate-900">{selectedStudent.name}</h3>
                <p className="text-xs text-slate-500">{selectedStudent.email}</p>
              </div>
              <button onClick={() => setSelectedStudent(null)} className="p-1 rounded-lg hover:bg-slate-100 text-slate-400 hover:text-slate-600 cursor-pointer"><X className="w-5 h-5" /></button>
            </div>

            <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 space-y-3">
              <div className="text-xs font-semibold text-slate-700 uppercase tracking-wider">Grant Manual Course Access</div>
              <div className="flex gap-2">
                <select value={grantCourseId} onChange={(e) => setGrantCourseId(e.target.value)} className="flex-1 px-3 py-2 rounded-xl border border-slate-200 bg-white text-sm focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 outline-none transition">
                  {courses.map((c) => <option key={c.id} value={c.id}>{c.title}</option>)}
                </select>
                <button onClick={grantAccess} className="px-4 py-2 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 hover:opacity-95 text-white text-xs font-semibold flex items-center gap-1 shadow-sm shadow-indigo-500/20 transition cursor-pointer">
                  <ShieldCheck className="w-4 h-4" /> Grant
                </button>
              </div>
            </div>

            <div>
              <h4 className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">Current Enrollments</h4>
              <div className="divide-y divide-slate-100">
                {studentDetail.enrollments.length === 0 && <p className="text-xs text-slate-400 py-3">No courses enrolled.</p>}
                {studentDetail.enrollments.map((enr) => (
                  <div key={enr.id} className="py-2.5 flex items-center justify-between">
                    <div>
                      <div className="text-sm font-medium text-slate-800">{enr.course_title}</div>
                      <div className="text-xs text-slate-400">
                        {enr.is_active ? 'Active' : 'Revoked'} {enr.granted_by_admin ? '• Granted by Admin' : ''}
                      </div>
                    </div>
                    {enr.is_active && (
                      <button onClick={() => revokeAccess(enr.course_id)} className="text-rose-600 hover:bg-rose-50 px-2.5 py-1 rounded-lg text-xs font-semibold flex items-center gap-1 transition cursor-pointer">
                        <ShieldOff className="w-3.5 h-3.5" /> Revoke
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
}
