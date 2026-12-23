import React, { useEffect, useMemo, useState } from 'react';
import { apiFetch } from '../api';
import {
  LayoutDashboard, BookOpen, Gift, FileText, BookMarked, FileCheck2,
  Briefcase, Users, ShoppingBag, MessageSquare, Bell, PlayCircle,
  Settings, LogOut, Menu, X, Search, Plus, ChevronRight, ListPlus, Tags
} from 'lucide-react';

const NAV_GROUPS = [
  {
    title: 'Overview',
    items: [
      { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    ],
  },
  {
    title: 'Courses & Material',
    items: [
      { id: 'courses', label: 'Courses (Paid & Free)', icon: BookOpen },
      { id: 'books', label: 'Books', icon: BookMarked },
      { id: 'notes', label: 'PDF Class Notes', icon: FileText },
      { id: 'pyq', label: 'Syllabus & PYQ', icon: Gift },
    ],
  },
  {
    title: 'Tests & Vacancies',
    items: [
      { id: 'tests', label: 'Tests & Daily Quiz', icon: FileCheck2 },
      { id: 'vacancies', label: 'New Vacancies', icon: Briefcase },
    ],
  },
  {
    title: 'Students & Support',
    items: [
      { id: 'students', label: 'Students', icon: Users },
      { id: 'orders', label: 'Purchases', icon: ShoppingBag },
      { id: 'tickets', label: 'Support Chat', icon: MessageSquare },
      { id: 'notifications', label: 'Notifications', icon: Bell },
    ],
  },
  {
    title: 'App Config',
    items: [
      { id: 'tutorials', label: 'App Tutorials', icon: PlayCircle },
      { id: 'dropdowns', label: 'Dropdown Lists', icon: ListPlus },
      { id: 'categories', label: 'Exam Categories', icon: Tags },
      { id: 'settings', label: 'Settings', icon: Settings },
    ],
  },
];

const NAV_ITEMS = NAV_GROUPS.flatMap((g) => g.items.map((item) => ({ ...item, group: g.title })));

export default function Layout({ user, activeTab, setActiveTab, onLogout, children }) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [quickSearch, setQuickSearch] = useState('');
  const [searchFocused, setSearchFocused] = useState(false);
  const [systemStatus, setSystemStatus] = useState('Checking');

  const currentItem = NAV_ITEMS.find((i) => i.id === activeTab) || NAV_ITEMS[0];

  useEffect(() => {
    apiFetch('/health')
      .then(() => setSystemStatus('Online'))
      .catch(() => setSystemStatus('Offline'));
  }, []);

  const matchingNavItems = useMemo(() => {
    const q = quickSearch.trim().toLowerCase();
    if (!q) return [];
    return NAV_ITEMS.filter(
      (item) =>
        item.label.toLowerCase().includes(q) ||
        item.group.toLowerCase().includes(q)
    );
  }, [quickSearch]);

  const handleQuickNavigate = (id) => {
    setActiveTab(id);
    setQuickSearch('');
    setSearchFocused(false);
  };

  return (
    <div className="min-h-screen flex bg-[#F8FAFC] text-slate-900">
      {/* Mobile overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-slate-900/30 backdrop-blur-xs z-20 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Crisp White Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-30 w-64 h-screen bg-white border-r border-slate-200/80 flex flex-col transition-transform duration-200 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        }`}
      >
        {/* Brand Logo */}
        <div className="h-16 flex items-center justify-between px-5 border-b border-slate-100">
          <div className="flex items-center gap-2.5">
            <img src="/logo.jpg" alt="Study Material" className="w-12 h-12 object-contain rounded-lg" />
            <div>
              <div className="font-bold text-sm text-slate-900 leading-tight">ExamPrep</div>
              <div className="text-[11px] text-slate-400 font-medium">Web Admin Panel</div>
            </div>
          </div>
          <button
            onClick={() => setSidebarOpen(false)}
            className="lg:hidden p-1.5 rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-600"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Navigation Groups */}
        <nav className="flex-1 px-3 py-4 space-y-5 overflow-y-auto">
          {NAV_GROUPS.map((group) => (
            <div key={group.title}>
              <div className="px-3 mb-1.5 text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                {group.title}
              </div>
              <div className="space-y-0.5">
                {group.items.map((item) => {
                  const Icon = item.icon;
                  const active = activeTab === item.id;
                  return (
                    <button
                      key={item.id}
                      onClick={() => {
                        setActiveTab(item.id);
                        setSidebarOpen(false);
                      }}
                      className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-[13px] font-medium transition cursor-pointer ${
                        active
                          ? 'bg-gradient-to-r from-indigo-600 to-violet-600 text-white shadow-md shadow-indigo-500/25'
                          : 'text-slate-600 hover:bg-slate-100/80 hover:text-slate-900'
                      }`}
                    >
                      <Icon className={`w-4 h-4 shrink-0 ${active ? 'text-white' : 'text-slate-400'}`} />
                      <span className="truncate">{item.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </nav>

        {/* Sidebar Footer: System Status + Sign Out */}
        <div className="p-4 border-t border-slate-100 space-y-3">
          <div className="flex items-center justify-between px-1">
            <div className="flex items-center gap-2 text-xs text-slate-500">
              <span className={`w-2 h-2 rounded-full inline-block ${systemStatus === 'Online' ? 'bg-emerald-500' : systemStatus === 'Offline' ? 'bg-rose-500' : 'bg-amber-400'}`} />
              <span>
                System Status: <strong className={`font-semibold ${systemStatus === 'Online' ? 'text-emerald-600' : systemStatus === 'Offline' ? 'text-rose-600' : 'text-amber-600'}`}>{systemStatus}</strong>
              </span>
            </div>
            <div className="w-8 h-4.5 rounded-full bg-emerald-500 p-0.5 flex justify-end items-center">
              <span className="w-3.5 h-3.5 rounded-full bg-white shadow-xs" />
            </div>
          </div>

          <button
            onClick={onLogout}
            className="w-full flex items-center justify-center gap-2 py-2 rounded-xl border border-slate-200 bg-slate-50/70 hover:bg-rose-50 hover:border-rose-200 hover:text-rose-600 text-slate-600 text-xs font-semibold transition cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0 lg:ml-64">
        {/* Premium Top Header */}
        <header className="bg-white/95 backdrop-blur-xs border-b border-slate-200/80 px-4 lg:px-8 py-3.5 sticky top-0 z-10">
          <div className="flex flex-wrap items-center justify-between gap-4">
            {/* Left: Mobile Menu + Breadcrumb + Page Title */}
            <div className="flex items-center gap-3 min-w-0">
              <button
                onClick={() => setSidebarOpen(true)}
                className="lg:hidden p-2 rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-50"
              >
                <Menu className="w-5 h-5" />
              </button>
              <div className="min-w-0">
                <div className="flex items-center gap-1.5 text-xs text-slate-400 font-medium">
                  <span>{currentItem?.group}</span>
                  <ChevronRight className="w-3 h-3" />
                  <span className="text-slate-700 font-semibold">{currentItem?.label}</span>
                </div>
                <div className="flex items-center gap-2.5 mt-0.5">
                  <h2 className="text-xl font-bold text-slate-900 tracking-tight truncate">
                    {currentItem?.label}
                  </h2>
                </div>
                <p className="text-xs text-slate-500 hidden sm:block mt-0.5">
                  Welcome back, {user?.name || 'Admin'} • Exam Preparation Management System
                </p>
              </div>
            </div>

            {/* Right: Search Bar, Notification Bell, + Add Course, Settings, Profile */}
            <div className="flex items-center gap-2.5 flex-wrap">
              {/* Quick Section Search */}
              <div className="relative hidden md:block w-64">
                <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-2.5" />
                <input
                  type="text"
                  value={quickSearch}
                  onChange={(e) => setQuickSearch(e.target.value)}
                  onFocus={() => setSearchFocused(true)}
                  onBlur={() => setTimeout(() => setSearchFocused(false), 150)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && matchingNavItems.length > 0) {
                      handleQuickNavigate(matchingNavItems[0].id);
                    }
                  }}
                  placeholder="Search courses, students, tests..."
                  className="w-full pl-9 pr-3.5 py-2 rounded-xl border border-slate-200 bg-slate-50/70 text-xs text-slate-700 placeholder:text-slate-400 focus:bg-white focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 outline-none transition"
                />
                {searchFocused && matchingNavItems.length > 0 && (
                  <div className="absolute left-0 right-0 mt-1.5 bg-white rounded-xl border border-slate-200 shadow-lg py-1.5 z-30">
                    {matchingNavItems.map((item) => {
                      const Icon = item.icon;
                      return (
                        <button
                          key={item.id}
                          type="button"
                          onMouseDown={() => handleQuickNavigate(item.id)}
                          className="w-full px-3.5 py-2 text-left text-xs hover:bg-indigo-50 flex items-center justify-between text-slate-700 cursor-pointer"
                        >
                          <span className="flex items-center gap-2 font-medium">
                            <Icon className="w-3.5 h-3.5 text-indigo-600" />
                            {item.label}
                          </span>
                          <span className="text-[10px] text-slate-400">{item.group}</span>
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* Bell Icon */}
              <button
                type="button"
                onClick={() => setActiveTab('notifications')}
                title="Notifications"
                className="relative p-2.5 rounded-xl border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 hover:text-indigo-600 transition cursor-pointer"
              >
                <Bell className="w-4 h-4" />
                <span className="w-2 h-2 rounded-full bg-rose-500 absolute top-2 right-2 ring-2 ring-white" />
              </button>

              {/* + Add Course CTA */}
              <button
                type="button"
                onClick={() => setActiveTab('courses')}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 hover:opacity-95 text-white text-xs font-semibold shadow-md shadow-indigo-500/25 transition cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add Course</span>
              </button>

              {/* Settings Icon */}
              <button
                type="button"
                onClick={() => setActiveTab('settings')}
                title="Settings"
                className="p-2.5 rounded-xl border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 hover:text-indigo-600 transition cursor-pointer"
              >
                <Settings className="w-4 h-4" />
              </button>

              {/* Admin Profile */}
              <div className="flex items-center gap-2.5 pl-2 ml-0.5 border-l border-slate-200">
                <div className="w-9 h-9 rounded-full bg-gradient-to-br from-indigo-600 to-violet-600 text-white font-bold text-xs flex items-center justify-center shadow-xs">
                  {user?.name?.charAt(0) || 'A'}
                </div>
                <div className="hidden sm:block leading-tight">
                  <div className="text-xs font-semibold text-slate-800 max-w-[130px] truncate">
                    {user?.name || 'Admin'}
                  </div>
                  <div className="text-[11px] text-slate-400">System Manager</div>
                </div>
              </div>
            </div>
          </div>
        </header>

        <main className="flex-1 p-4 lg:p-8 overflow-y-auto">
          {children}
        </main>
      </div>
    </div>
  );
}
