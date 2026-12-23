import React, { useEffect, useState } from 'react';
import { apiFetch, getToken, setToken } from './api';
import Layout from './components/Layout';
import LoginPage from './pages/LoginPage';
import DashboardPage from './pages/DashboardPage';
import CoursesPage from './pages/CoursesPage';
import TestsPage from './pages/TestsPage';
import VacanciesPage from './pages/VacanciesPage';
import StudentsPage from './pages/StudentsPage';
import MaterialsPage from './pages/MaterialsPage';
import OrdersTicketsPage from './pages/OrdersTicketsPage';
import AppSettingsPage from './pages/AppSettingsPage';
import DropdownOptionsPage from './pages/DropdownOptionsPage';
import CategoriesPage from './pages/CategoriesPage';

export default function App() {
  const [user, setUser] = useState(null);
  const [checking, setChecking] = useState(true);
  const [activeTab, setActiveTab] = useState('dashboard');

  useEffect(() => {
    const token = getToken();
    if (!token) {
      setChecking(false);
      return;
    }
    apiFetch('/auth/me')
      .then((data) => {
        if (data.user?.role === 'admin') {
          setUser(data.user);
        } else {
          setToken(null);
        }
      })
      .catch(() => setToken(null))
      .finally(() => setChecking(false));
  }, []);

  const handleLogout = () => {
    setToken(null);
    setUser(null);
  };

  if (checking) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50 text-slate-500 text-sm">
        Loading ExamPrep Admin...
      </div>
    );
  }

  if (!user) {
    return <LoginPage onLogin={setUser} />;
  }

  return (
    <Layout user={user} activeTab={activeTab} setActiveTab={setActiveTab} onLogout={handleLogout}>
      {activeTab === 'dashboard' && <DashboardPage onNavigate={setActiveTab} />}
      {activeTab === 'categories' && <CategoriesPage />}
      {activeTab === 'courses' && <CoursesPage />}
      {activeTab === 'books' && <MaterialsPage key="book" initialType="book" />}
      {activeTab === 'notes' && <MaterialsPage key="class_notes" initialType="class_notes" />}
      {activeTab === 'pyq' && <MaterialsPage key="pyq" initialType="pyq" />}
      {activeTab === 'tests' && <TestsPage />}
      {activeTab === 'vacancies' && <VacanciesPage />}
      {activeTab === 'students' && <StudentsPage />}
      {activeTab === 'orders' && <OrdersTicketsPage key="orders" initialTab="orders" />}
      {activeTab === 'tickets' && <OrdersTicketsPage key="tickets" initialTab="tickets" />}
      {activeTab === 'notifications' && <OrdersTicketsPage key="notifications" initialTab="notifications" />}
      {activeTab === 'tutorials' && <AppSettingsPage />}
      {activeTab === 'settings' && <AppSettingsPage />}
      {activeTab === 'dropdowns' && <DropdownOptionsPage />}
    </Layout>
  );
}
