import React, { useState, useEffect } from 'react';
import { User, Calendar, FileText, Database, Shield, Activity, LogOut } from 'lucide-react';
import { Routes, Route, Navigate, useNavigate, useLocation } from 'react-router-dom';

import LandingPage from './pages/LandingPage.jsx';
import PatientView from './view/PatientView.jsx';
import PatientDetails from './view/PatientDetails.jsx';
import CalendarView from './view/CalendarView.jsx';
import ReportsView from './view/ReportsView.jsx';
import KnowledgeBaseView from './view/KnowledgeBaseView.jsx';
import AuditLogView from './view/AuditLogView.jsx';

import { apiFetch } from './utils/api.js';

export default function App() {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(localStorage.getItem('medassist_token'));

  const navigate = useNavigate();
  const location = useLocation();

  // Відновлення користувача з localStorage
  useEffect(() => {
    if (token) {
      const savedUser = localStorage.getItem('medassist_user');
      if (savedUser) setUser(JSON.parse(savedUser));
    }
  }, [token]);

  // Логування дій
  const logAction = async (action, resource = "System", severity = "info", details = "") => {
    if (!user) return;
    try {
      await apiFetch('/logs', 'POST', { user: user.name, action, resource, severity, details }, token);
    } catch (e) { console.error("Logging failed", e); }
  };

  // Авторизація
  const handleLogin = async ({ username, password }) => {
    try {
      const data = await apiFetch('/auth/login', 'POST', { username, password });
      setToken(data.token);
      setUser(data.user);
      localStorage.setItem('medassist_token', data.token);
      localStorage.setItem('medassist_user', JSON.stringify(data.user));
      navigate(data.user.role === 'admin' ? '/kb' : '/patients');
    } catch (e) {
      throw e;
    }
  };

  const handleLogout = () => {
    setToken(null);
    setUser(null);
    localStorage.removeItem('medassist_token');
    localStorage.removeItem('medassist_user');
    navigate('/');
  };

  // Якщо користувач не залогінений — показуємо лендинг / логін
  if (!token || !user) return <LandingPage onLogin={handleLogin} />;

  // Навігаційні елементи
  const navItems = [
    { id: 'patients', icon: User, label: 'Пацієнти', roles: ['doctor', 'admin'] },
    { id: 'calendar', icon: Calendar, label: 'Календар', roles: ['doctor', 'admin'] },
    { id: 'reports', icon: FileText, label: 'Звітність', roles: ['doctor', 'admin'] },
    { type: 'divider' },
    { id: 'kb', icon: Database, label: 'База Знань', roles: ['admin'] },
    { id: 'logs', icon: Shield, label: 'Аудит', roles: ['admin'] },
  ];

  const getActiveTab = () => {
    const p = location.pathname;
    if (p.startsWith('/patients')) return 'patients';
    if (p.startsWith('/calendar')) return 'calendar';
    if (p.startsWith('/reports')) return 'reports';
    if (p.startsWith('/kb')) return 'kb';
    if (p.startsWith('/logs')) return 'logs';
    return '';
  }

  const activeTab = getActiveTab();

  return (
    <div className="min-h-screen flex font-sans text-slate-900 overflow-hidden bg-[#F8FAFC]">
      {/* Sidebar */}
      <aside className="w-72 bg-white flex flex-col shrink-0 border-r border-slate-100 shadow-[4px_0_24px_rgba(0,0,0,0.02)] z-20 print:hidden">
        {/* Логотип */}
        <div className="p-8 pb-10 flex items-center gap-3">
          <div className="bg-gradient-to-tr from-indigo-600 to-violet-600 p-2.5 rounded-xl shadow-lg shadow-indigo-200">
            <Activity className="text-white" size={24} />
          </div>
          <span className="font-extrabold text-2xl bg-clip-text text-transparent bg-gradient-to-r from-slate-800 to-slate-600 tracking-tight">
            MedAssist
          </span>
        </div>

        {/* Меню */}
        <nav className="flex-1 space-y-2 py-4 px-4">
          {navItems.map((item, idx) => {
            if (item.type === 'divider') return user.role === 'admin' ? <div key={idx} className="my-4 border-t border-slate-100 mx-2" /> : null;
            if (!item.roles.includes(user.role)) return null;

            return (
              <button
                key={item.id}
                onClick={() => { navigate(`/${item.id}`); }}
                className={`w-full flex items-center gap-4 px-4 py-3 rounded-xl transition-all duration-300 font-medium ${
                  activeTab === item.id
                    ? 'bg-indigo-50 text-indigo-700 shadow-sm'
                    : 'text-slate-500 hover:text-slate-800 hover:bg-slate-50'
                }`}
              >
                <item.icon size={20} className={activeTab === item.id ? 'text-indigo-600' : 'text-slate-400'} />
                <span className="text-sm">{item.label}</span>
              </button>
            );
          })}
        </nav>

        {/* Профіль і вихід */}
        <div className="p-6 border-t border-slate-50">
          <div className="flex items-center gap-3 mb-4 p-3 bg-slate-50 rounded-2xl border border-slate-100">
            <div className="w-10 h-10 rounded-full bg-slate-200 flex items-center justify-center font-bold text-slate-600 uppercase">
              {user.name[0]}
            </div>
            <div className="text-sm overflow-hidden">
              <div className="font-bold text-slate-700 truncate">{user.name}</div>
              <div className="text-indigo-500 text-xs font-medium capitalize">
                {user.role === 'admin' ? 'Адміністратор' : 'Лікар'}
              </div>
            </div>
          </div>
          <button
            onClick={handleLogout}
            className="w-full flex items-center justify-center gap-2 text-slate-400 hover:text-red-500 transition py-2 text-sm font-medium"
          >
            <LogOut size={16} /> Вихід
          </button>
        </div>
      </aside>

      {/* Основна область */}
      <main className="flex-1 flex flex-col h-screen overflow-hidden relative">
        <div className="flex-1 overflow-auto p-8 pt-10 scroll-smooth print:overflow-visible print:h-auto print:p-0">
          <div className="max-w-7xl mx-auto pb-10 print:max-w-none print:pb-0">
            <Routes>
              <Route path="/" element={<Navigate to="/patients" replace />} />
              <Route path="/patients" element={<PatientView token={token} user={user} onSelect={(p) => { navigate(`/patients/${p.id}`); logAction('View Patient', `Patient #${p.id}`); }} logAction={logAction} />} />
              <Route path="/patients/:id" element={<PatientDetails token={token} user={user} onBack={() => navigate('/patients')} logAction={logAction} />} />
              <Route path="/calendar" element={<CalendarView token={token} user={user} onLogAction={logAction} />} />
              <Route path="/reports" element={<ReportsView token={token} />} />
              <Route path="/kb" element={<KnowledgeBaseView token={token} logAction={logAction} />} />
              <Route path="/logs" element={<AuditLogView token={token} />} />
            </Routes>
          </div>
        </div>
      </main>
    </div>
  );
}
