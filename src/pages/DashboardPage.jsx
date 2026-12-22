import React, { useEffect, useState } from 'react';
import {
  Users, BookOpen, FileCheck2, IndianRupee, ShoppingBag,
  Briefcase, MessageSquare, ArrowRight, Landmark, Train, Award
} from 'lucide-react';
import { apiFetch } from '../api';

function Sparkline({ stroke, path }) {
  return (
    <svg viewBox="0 0 64 24" className="w-16 h-6 shrink-0" fill="none">
      <path
        d={path}
        stroke={stroke}
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function AvatarBadge({ name }) {
  const initial = (name || 'S').trim().charAt(0).toUpperCase();
  return (
    <div className="w-8 h-8 rounded-full bg-indigo-50 border border-indigo-100 text-indigo-700 font-semibold text-xs flex items-center justify-center shrink-0">
      {initial}
    </div>
  );
}

export default function DashboardPage({ onNavigate }) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    apiFetch('/admin/analytics')
      .then(setData)
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="text-slate-500 text-sm">Loading analytics...</div>;
  if (error) return <div className="text-rose-600 text-sm">{error}</div>;

  const { stats, recentOrders, recentAttempts, categoryBreakdown } = data;

  // Row 1: Pastel-tinted hero KPI cards with solid icon badges & mini sparklines
  const pastelCards = [
    {
      label: 'Total Students',
      value: stats.totalUsers.toLocaleString('en-IN'),
      sub: 'Registered learners',
      icon: Users,
      cardClass: 'bg-gradient-to-br from-blue-50/90 to-indigo-50/50 border-blue-200/70',
      iconBg: 'bg-blue-500 shadow-blue-500/25',
      sparkColor: '#3b82f6',
      sparkPath: 'M2 18 L14 14 L26 16 L38 9 L50 11 L62 4',
      subColor: 'text-blue-600',
    },
    {
      label: 'Active Batches',
      value: stats.activeBatches.toLocaleString('en-IN'),
      sub: 'Published courses',
      icon: BookOpen,
      cardClass: 'bg-gradient-to-br from-violet-50/90 to-purple-50/50 border-violet-200/70',
      iconBg: 'bg-violet-500 shadow-violet-500/25',
      sparkColor: '#8b5cf6',
      sparkPath: 'M2 16 L16 17 L28 12 L42 13 L52 7 L62 5',
      subColor: 'text-violet-600',
    },
    {
      label: 'Test Attempts',
      value: stats.testAttempts.toLocaleString('en-IN'),
      sub: 'Submissions recorded',
      icon: FileCheck2,
      cardClass: 'bg-gradient-to-br from-emerald-50/90 to-teal-50/50 border-emerald-200/70',
      iconBg: 'bg-emerald-500 shadow-emerald-500/25',
      sparkColor: '#10b981',
      sparkPath: 'M2 19 L15 13 L28 15 L40 8 L51 10 L62 3',
      subColor: 'text-emerald-600',
    },
    {
      label: 'Course Purchases',
      value: stats.totalPurchases.toLocaleString('en-IN'),
      sub: `₹${stats.totalRevenue.toLocaleString('en-IN')} Revenue`,
      icon: ShoppingBag,
      cardClass: 'bg-gradient-to-br from-amber-50/90 to-orange-50/50 border-amber-200/70',
      iconBg: 'bg-amber-500 shadow-amber-500/25',
      sparkColor: '#f59e0b',
      sparkPath: 'M2 17 L16 15 L28 10 L40 12 L52 6 L62 4',
      subColor: 'text-amber-700',
    },
  ];

  // Row 2: Crisp white secondary KPI cards with vivid square icon badges
  const secondaryCards = [
    {
      label: 'Total Revenue',
      value: `₹${stats.totalRevenue.toLocaleString('en-IN')}`,
      icon: IndianRupee,
      iconBg: 'bg-fuchsia-500 shadow-fuchsia-500/20',
    },
    {
      label: 'Open Tickets',
      value: stats.openTickets,
      icon: MessageSquare,
      iconBg: 'bg-rose-500 shadow-rose-500/20',
    },
    {
      label: 'Active Vacancies',
      value: stats.activeVacancies,
      icon: Briefcase,
      iconBg: 'bg-sky-500 shadow-sky-500/20',
    },
    {
      label: 'Total Tests',
      value: stats.totalTests,
      icon: FileCheck2,
      iconBg: 'bg-teal-500 shadow-teal-500/20',
    },
  ];

  const maxCourses = Math.max(1, ...categoryBreakdown.map((c) => c.course_count));
  const totalCategoryCourses = categoryBreakdown.reduce((sum, c) => sum + c.course_count, 0);

  const categoryIconStyles = [
    { icon: Award, box: 'bg-indigo-50 text-indigo-600' },
    { icon: Landmark, box: 'bg-blue-50 text-blue-600' },
    { icon: Train, box: 'bg-purple-50 text-purple-600' },
    { icon: BookOpen, box: 'bg-teal-50 text-teal-600' },
  ];

  return (
    <div className="space-y-6">
      {/* Row 1: Pastel-tinted Hero KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {pastelCards.map((c) => {
          const Icon = c.icon;
          return (
            <div
              key={c.label}
              className={`rounded-2xl p-5 border shadow-xs flex flex-col justify-between gap-3 transition hover:shadow-sm ${c.cardClass}`}
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-xs font-medium text-slate-600">{c.label}</p>
                  <p className="text-2xl font-bold text-slate-900 mt-1 tracking-tight">{c.value}</p>
                </div>
                <div className={`w-10 h-10 rounded-xl flex items-center justify-center text-white shadow-md shrink-0 ${c.iconBg}`}>
                  <Icon className="w-5 h-5" />
                </div>
              </div>
              <div className="flex items-end justify-between gap-2">
                <span className={`text-xs font-medium ${c.subColor}`}>{c.sub}</span>
                <Sparkline stroke={c.sparkColor} path={c.sparkPath} />
              </div>
            </div>
          );
        })}
      </div>

      {/* Row 2: Crisp White Secondary KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {secondaryCards.map((c) => {
          const Icon = c.icon;
          return (
            <div
              key={c.label}
              className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-xs flex items-center justify-between transition hover:shadow-sm"
            >
              <div>
                <p className="text-xs font-medium text-slate-500">{c.label}</p>
                <p className="text-2xl font-bold text-slate-900 mt-1 tracking-tight">{c.value}</p>
              </div>
              <div className={`w-10 h-10 rounded-xl flex items-center justify-center text-white shadow-md shrink-0 ${c.iconBg}`}>
                <Icon className="w-5 h-5" />
              </div>
            </div>
          );
        })}
      </div>

      {/* Row 3: Category Breakdown & Recent Course Purchases */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Category Breakdown */}
        <div className="lg:col-span-5 bg-white rounded-2xl p-6 border border-slate-200/80 shadow-xs flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-5">
              <h3 className="text-sm font-semibold text-slate-900">Courses by Exam Category</h3>
              {onNavigate && (
                <button
                  type="button"
                  onClick={() => onNavigate('courses')}
                  className="text-xs font-semibold text-indigo-600 hover:text-indigo-700 cursor-pointer"
                >
                  View All
                </button>
              )}
            </div>
            <div className="space-y-4">
              {categoryBreakdown.map((cat, idx) => {
                const style = categoryIconStyles[idx % categoryIconStyles.length];
                const CatIcon = style.icon;
                const pct = totalCategoryCourses > 0
                  ? Math.round((cat.course_count / totalCategoryCourses) * 100)
                  : 0;
                const barWidth = cat.course_count > 0
                  ? Math.max(12, Math.round((cat.course_count / maxCourses) * 100))
                  : 0;

                return (
                  <div key={cat.name} className="space-y-1.5">
                    <div className="flex items-center justify-between gap-3">
                      <div className="flex items-center gap-2.5 min-w-0">
                        <div className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 ${style.box}`}>
                          <CatIcon className="w-3.5 h-3.5" />
                        </div>
                        <span className="text-xs font-semibold text-slate-800 truncate">{cat.name}</span>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <span className="text-xs text-slate-400 font-medium">{pct}%</span>
                        <span className="px-2 py-0.5 rounded-md bg-indigo-50 text-indigo-700 text-[11px] font-semibold">
                          {cat.course_count} {cat.course_count === 1 ? 'Batch' : 'Batches'}
                        </span>
                      </div>
                    </div>
                    <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-gradient-to-r from-indigo-600 to-violet-500 rounded-full transition-all"
                        style={{ width: `${barWidth}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {onNavigate && (
            <button
              type="button"
              onClick={() => onNavigate('courses')}
              className="mt-6 w-full py-2.5 rounded-xl border border-slate-200 hover:bg-indigo-50/60 hover:border-indigo-200 text-xs font-semibold text-indigo-600 flex items-center justify-center gap-1.5 transition cursor-pointer"
            >
              <span>View All Categories</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        {/* Recent Course Purchases */}
        <div className="lg:col-span-7 bg-white rounded-2xl p-6 border border-slate-200/80 shadow-xs flex flex-col justify-between">
          <div>
            <h3 className="text-sm font-semibold text-slate-900 mb-4">Recent Course Purchases</h3>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-slate-200/80 text-[11px] text-slate-400 uppercase tracking-wider">
                    <th className="pb-3 font-semibold">Student</th>
                    <th className="pb-3 font-semibold">Course</th>
                    <th className="pb-3 font-semibold">Amount</th>
                    <th className="pb-3 font-semibold">Method</th>
                    <th className="pb-3 font-semibold">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {recentOrders.length === 0 && (
                    <tr><td colSpan={5} className="py-6 text-center text-slate-400 text-xs">No orders yet</td></tr>
                  )}
                  {recentOrders.map((o) => (
                    <tr key={o.id} className="hover:bg-slate-50/70 transition">
                      <td className="py-3.5 pr-3">
                        <div className="flex items-center gap-2.5">
                          <AvatarBadge name={o.student_name} />
                          <div>
                            <div className="font-semibold text-slate-800 text-xs">{o.student_name}</div>
                            <div className="text-[11px] text-slate-400">{o.student_email}</div>
                          </div>
                        </div>
                      </td>
                      <td className="py-3.5 pr-3 text-xs text-slate-700 font-medium">{o.course_title}</td>
                      <td className="py-3.5 pr-3 font-semibold text-slate-900 text-xs">₹{o.amount.toLocaleString('en-IN')}</td>
                      <td className="py-3.5 pr-3 text-xs text-slate-500 uppercase">{o.payment_method}</td>
                      <td className="py-3.5">
                        <span className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold capitalize ${
                          o.status === 'paid' ? 'bg-emerald-50 text-emerald-700' : 'bg-amber-50 text-amber-700'
                        }`}>
                          {o.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {onNavigate && (
            <div className="mt-5 pt-4 border-t border-slate-100 flex justify-center">
              <button
                type="button"
                onClick={() => onNavigate('orders')}
                className="px-4 py-2 rounded-xl border border-slate-200 hover:bg-slate-50 text-xs font-semibold text-slate-700 inline-flex items-center gap-1.5 transition cursor-pointer"
              >
                <span>View All Transactions</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Row 4: Recent Test Attempts */}
      <div className="bg-white rounded-2xl p-6 border border-slate-200/80 shadow-xs">
        <h3 className="text-sm font-semibold text-slate-900 mb-4">Recent Test Attempts</h3>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-slate-200/80 text-[11px] text-slate-400 uppercase tracking-wider">
                <th className="pb-3 font-semibold">Student</th>
                <th className="pb-3 font-semibold">Test Name</th>
                <th className="pb-3 font-semibold">Score</th>
                <th className="pb-3 font-semibold">Correct / Wrong</th>
                <th className="pb-3 font-semibold">Submitted Time</th>
                <th className="pb-3 font-semibold">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {recentAttempts.length === 0 && (
                <tr><td colSpan={6} className="py-6 text-center text-slate-400 text-xs">No test attempts yet</td></tr>
              )}
              {recentAttempts.map((a) => (
                <tr key={a.id} className="hover:bg-slate-50/70 transition">
                  <td className="py-3.5 pr-3">
                    <div className="flex items-center gap-2.5">
                      <AvatarBadge name={a.student_name} />
                      <span className="font-semibold text-slate-800 text-xs">{a.student_name}</span>
                    </div>
                  </td>
                  <td className="py-3.5 pr-3 text-xs text-slate-700 font-medium">{a.test_title}</td>
                  <td className="py-3.5 pr-3 font-semibold text-indigo-600 text-xs">{a.score} / {a.total_marks}</td>
                  <td className="py-3.5 pr-3 text-xs">
                    <span className="text-emerald-600 font-semibold">{a.correct_count}</span>
                    <span className="text-slate-400"> / </span>
                    <span className="text-rose-500 font-semibold">{a.wrong_count}</span>
                  </td>
                  <td className="py-3.5 pr-3 text-xs text-slate-500">{new Date(a.submitted_at).toLocaleString()}</td>
                  <td className="py-3.5">
                    <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-50 text-emerald-700">
                      Completed
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
