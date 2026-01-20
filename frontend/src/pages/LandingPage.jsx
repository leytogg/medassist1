import React, { useState } from 'react';
import { Activity, ArrowRight, CheckCircle, Cpu, Lock, BarChart2, Calendar, Database, Printer, HeartPulse, Zap, Shield } from 'lucide-react';
import AuthModal from '../view/AuthModal.jsx';

const LandingPage = ({ onLogin }) => {
  const [showAuth, setShowAuth] = useState(false);
  const [authRole, setAuthRole] = useState('doctor');

  const openAuth = (role) => {
      setAuthRole(role);
      setShowAuth(true);
  };

  return (
    <div className="min-h-screen bg-slate-50 relative overflow-x-hidden font-sans selection:bg-indigo-500 selection:text-white">
      <AuthModal isOpen={showAuth} onClose={() => setShowAuth(false)} onLogin={onLogin} initialRole={authRole} />

      {/* Hero Section */}
      <div className="relative bg-slate-900 pb-24 pt-10 overflow-hidden isolate min-h-[90vh] flex flex-col justify-center">
         {/* Background Effects */}
         <div className="absolute top-[-20%] left-[-10%] w-[800px] h-[800px] bg-indigo-500/20 rounded-full blur-[120px] animate-pulse"></div>
         <div className="absolute bottom-[0%] right-[-10%] w-[600px] h-[600px] bg-purple-500/20 rounded-full blur-[100px]"></div>
         <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/carbon-fibre.png')] opacity-[0.03] z-0"></div>

         <header className="absolute top-0 w-full z-20 container mx-auto px-6 py-6 flex justify-between items-center">
            <div className="flex items-center gap-3 text-white">
                <div className="bg-gradient-to-tr from-indigo-500 to-purple-600 p-2.5 rounded-xl shadow-lg shadow-indigo-500/30"><Activity size={24} className="text-white" /></div>
                <span className="text-2xl font-extrabold tracking-tight">MedAssist</span>
            </div>
            <button onClick={() => openAuth('doctor')} className="bg-white/10 hover:bg-white/20 text-white backdrop-blur-md px-6 py-2.5 rounded-full font-bold transition-all text-sm border border-white/10 flex items-center gap-2 hover:scale-105 active:scale-95 shadow-lg">
              <Lock size={16}/> Вхід у систему
            </button>
         </header>

         <div className="container mx-auto px-6 relative z-10 text-center mt-20">
            <div className="inline-flex items-center gap-2 bg-indigo-900/50 backdrop-blur-md px-4 py-1.5 rounded-full text-indigo-300 text-xs font-bold uppercase tracking-wider mb-8 border border-indigo-500/30 animate-in fade-in slide-in-from-bottom-4 duration-700">
               <Zap size={14} className="text-yellow-400" /> Версія 1.0 (Бета)
            </div>
            <h1 className="text-5xl md:text-7xl lg:text-8xl font-extrabold text-white mb-8 tracking-tight leading-[1.1] animate-in fade-in slide-in-from-bottom-8 duration-1000">
               Медицина майбутнього <br/>
               <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 via-purple-400 to-pink-400">вже сьогодні</span>
            </h1>
            <p className="text-slate-400 text-lg md:text-xl max-w-2xl mx-auto leading-relaxed mb-10 font-light animate-in fade-in slide-in-from-bottom-12 duration-1000 delay-100">
               Інтелектуальна система підтримки клінічних рішень. Об'єднує точність протоколів, безпеку HIPAA та потужну аналітику в єдиному інтерфейсі.
            </p>
            
            <div className="flex flex-col sm:flex-row justify-center gap-4 mb-20 animate-in fade-in slide-in-from-bottom-16 duration-1000 delay-200">
               <button onClick={() => openAuth('doctor')} className="bg-indigo-600 hover:bg-indigo-500 text-white px-8 py-4 rounded-full font-bold shadow-xl shadow-indigo-900/50 hover:shadow-indigo-600/50 hover:-translate-y-1 transition-all flex items-center justify-center gap-3 text-lg group">
                  Розпочати роботу <ArrowRight size={20} className="group-hover:translate-x-1 transition-transform"/>
               </button>
               <button onClick={() => openAuth('admin')} className="bg-slate-800 hover:bg-slate-700 text-white border border-slate-700 px-8 py-4 rounded-full font-bold transition-all flex items-center justify-center gap-2 text-lg">
                  <Shield size={20}/> Панель Адміна
               </button>
            </div>

            {/* Dashboard Interface Mockup */}
            <div className="relative max-w-5xl mx-auto perspective-1000 animate-in fade-in zoom-in-95 duration-1000 delay-300 mt-10">
               <div className="rounded-2xl overflow-hidden shadow-2xl shadow-indigo-900/50 border border-slate-700/50 bg-slate-800 relative z-10 group">
                   <div className="absolute inset-0 bg-gradient-to-t from-slate-900 via-transparent to-transparent opacity-60 z-20 pointer-events-none"></div>
                   <img src="https://images.unsplash.com/photo-1551288049-bebda4e38f71?q=80&w=2070&auto=format&fit=crop" className="w-full h-auto object-cover opacity-90 group-hover:opacity-100 transition duration-700 transform group-hover:scale-[1.01]" alt="Dashboard Interface" />
                   
                   {/* Floating Badge */}
                   <div className="absolute bottom-10 right-10 z-30 bg-slate-900/80 backdrop-blur-md p-4 rounded-2xl border border-white/10 shadow-xl hidden md:flex items-center gap-3 animate-bounce delay-[2000ms]">
                       <div className="w-10 h-10 rounded-full bg-green-500/20 flex items-center justify-center text-green-400"><CheckCircle size={20}/></div>
                       <div>
                           <div className="text-white font-bold text-sm">Діагноз: ГРВІ</div>
                           <div className="text-slate-400 text-xs">Ймовірність: 98%</div>
                       </div>
                   </div>
               </div>
               {/* Glow effect */}
               <div className="absolute -inset-4 bg-indigo-500/30 blur-3xl -z-10 rounded-[3rem]"></div>
            </div>
         </div>
      </div>

      {/* Stats Section */}
      <div className="bg-indigo-600 py-10 relative overflow-hidden border-t border-indigo-500">
          <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/diamond-upholstery.png')] opacity-10"></div>
          <div className="container mx-auto px-6 relative z-10">
              <div className="grid grid-cols-2 md:grid-cols-4 gap-8 text-center divide-x divide-indigo-500/50">
                  {[
                      { val: "15k+", label: "Успішних візитів" },
                      { val: "99.9%", label: "Безвідмовність" },
                      { val: "<0.5s", label: "Швидкість API" },
                      { val: "24/7", label: "Моніторинг" }
                  ].map((s, i) => (
                      <div key={i} className="flex flex-col items-center">
                          <div className="text-3xl md:text-4xl font-extrabold text-white mb-1">{s.val}</div>
                          <div className="text-indigo-200 text-sm font-medium uppercase tracking-wider">{s.label}</div>
                      </div>
                  ))}
              </div>
          </div>
      </div>

      {/* Features Section */}
      <section className="py-24 bg-white relative">
         <div className="container mx-auto px-6">
            <div className="text-center max-w-3xl mx-auto mb-16">
                  <div className="text-indigo-600 font-bold uppercase tracking-widest text-xs mb-3">Можливості</div>
                  <h2 className="text-3xl md:text-5xl font-bold text-slate-900 mb-6">Більше ніж просто CRM</h2>
                  <p className="text-slate-500 text-lg">MedAssist надає повний спектр інструментів для автоматизації рутини лікаря та адміністратора.</p>
            </div>

            <div className="grid md:grid-cols-3 gap-8">
                {[
                    { icon: Cpu, title: "Система аналізу", desc: "Автоматичний аналіз симптомів і підказки можливих діагнозів на основі бази знань." },
                    { icon: Lock, title: "Безпека Даних", desc: "Шифрування, аудит доступу та повна відповідність стандартам безпеки." },
                    { icon: BarChart2, title: "Глибока Аналітика", desc: "Візуалізація трендів захворюваності та ефективності роботи клініки в реальному часі." },
                    { icon: Calendar, title: "Розумний Календар", desc: "Запобігання конфліктам часу та зручне планування візитів." },
                    { icon: Database, title: "База Знань", desc: "Гнучка система налаштування довідників хвороб та ліків адміністратором." },
                    { icon: Printer, title: "Звітність", desc: "Автоматична генерація офіційних звітів та рецептів в один клік." }
                ].map((item, i) => (
                    <div key={i} className="p-8 rounded-3xl bg-slate-50 border border-slate-100 hover:bg-white hover:shadow-xl hover:shadow-indigo-100 transition-all duration-300 group">
                        <div className="w-14 h-14 bg-indigo-100 rounded-2xl flex items-center justify-center text-indigo-600 mb-6 group-hover:bg-indigo-600 group-hover:text-white transition-colors">
                            <item.icon size={28}/>
                        </div>
                        <h4 className="font-bold text-xl text-slate-800 mb-3">{item.title}</h4>
                        <p className="text-slate-500 leading-relaxed">{item.desc}</p>
                    </div>
                ))}
            </div>
         </div>
      </section>

      {/* Workflow Section */}
      <section className="py-24 bg-slate-900 text-white relative overflow-hidden">
        <div className="absolute top-0 left-0 w-full h-full bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] opacity-5"></div>
        <div className="container mx-auto px-6 relative z-10">
             <div className="flex flex-col md:flex-row items-center gap-16">
                 <div className="flex-1 space-y-8">
                     <h2 className="text-4xl font-bold leading-tight">Простий процес <br/><span className="text-indigo-400">складної діагностики</span></h2>
                     <div className="space-y-6">
                         {[
                             { num: "01", title: "Реєстрація пацієнта", desc: "Швидке створення картки або пошук в архіві." },
                             { num: "02", title: "Введення симптомів", desc: "Лікар описує стан, система пропонує варіанти." },
                             { num: "03", title: "Підтвердження діагнозу", desc: "Вибір лікування та збереження історії." }
                         ].map((s, i) => (
                             <div key={i} className="flex items-start gap-4">
                                 <div className="text-3xl font-black text-slate-700">{s.num}</div>
                                 <div>
                                     <h4 className="text-xl font-bold mb-1">{s.title}</h4>
                                     <p className="text-slate-400">{s.desc}</p>
                                 </div>
                             </div>
                         ))}
                     </div>
                 </div>
                 <div className="flex-1">
                     <div className="relative">
                         <div className="absolute -inset-4 bg-gradient-to-r from-indigo-500 to-purple-500 rounded-2xl blur-xl opacity-30"></div>
                         <img src="https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?q=80&w=2070&auto=format&fit=crop" className="relative rounded-2xl shadow-2xl border border-slate-700" alt="Workflow" />
                     </div>
                 </div>
             </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-slate-950 text-slate-400 py-12 border-t border-slate-900">
          <div className="container mx-auto px-6">
              <div className="flex flex-col md:flex-row justify-between items-center mb-8">
                  <div className="flex items-center gap-2 text-white mb-4 md:mb-0">
                      <div className="bg-white/10 p-1.5 rounded-lg"><Activity size={20} /></div>
                      <span className="text-xl font-bold tracking-tight">MedAssist</span>
                  </div>
                  <div className="flex gap-8 text-sm font-medium">
                      <a href="#" className="hover:text-white transition-colors">Про нас</a>
                      <a href="#" className="hover:text-white transition-colors">Документація</a>
                      <a href="http://localhost:5000/api-docs/" className="hover:text-white transition-colors">API</a>
                      <a href="#" className="hover:text-white transition-colors">Контакти</a>
                  </div>
              </div>
              <div className="border-t border-slate-900 pt-8 flex flex-col md:flex-row justify-between items-center text-xs">
                  <p>© 2025 MedAssist System. All rights reserved.</p>
                  <p className="flex items-center gap-1">Зроблено з <HeartPulse size={12} className="text-red-500"/> для лікарів України.</p>
              </div>
          </div>
      </footer>
    </div>
  );
};

export default LandingPage;