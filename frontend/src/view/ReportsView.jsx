import React, { useEffect, useState } from 'react';
import { Users, Calendar, Activity, TrendingUp, PieChart, Printer, RefreshCw } from 'lucide-react';
import PageHeader from '../components/PageHeader.jsx';
import Card from '../components/Card.jsx';
import Button from '../components/Button.jsx';
import { apiFetch } from '../utils/api.js';

const ReportsView = ({ token }) => {
    const [stats, setStats] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        setLoading(true);
        apiFetch('/stats', 'GET', null, token)
            .then(data => { setStats(data); setLoading(false); })
            .catch(err => { console.error(err); setStats({}); setLoading(false); });
    }, [token]);

    const handlePrint = () => window.print();

    if (loading) return <div className="flex justify-center p-10"><RefreshCw className="animate-spin text-indigo-500"/></div>;

    const safeStats = {
        patients: stats?.patients || 0,
        appointments: stats?.appointments || 0,
        diagnoses: stats?.diagnoses || 0,
        trends: stats?.trends || [],
        topDiagnoses: stats?.topDiagnoses || []
    };

    const maxCount = safeStats.trends.length > 0 ? Math.max(...safeStats.trends.map(t => parseInt(t.count)), 1) : 1;

    return (
        <div className="space-y-8 animate-in fade-in print:space-y-4">
            <PageHeader 
                title="Аналітичний Центр" 
                subtitle="Глибока аналітика ефективності клініки"
                imageSrc="https://images.unsplash.com/photo-1551288049-bebda4e38f71?q=80&w=1170&auto=format&fit=crop"
            />

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 print:grid-cols-3">
                {[
                    { label: 'Пацієнтів', val: safeStats.patients, sub: 'Загальна база', color: 'text-blue-600', bg: 'bg-blue-50', icon: Users },
                    { label: 'Візитів', val: safeStats.appointments, sub: 'Актуальні записи', color: 'text-purple-600', bg: 'bg-purple-50', icon: Calendar },
                    { label: 'Діагнозів', val: safeStats.diagnoses, sub: 'В історії хвороб', color: 'text-emerald-600', bg: 'bg-emerald-50', icon: Activity }
                ].map((stat, i) => (
                    <div key={i} className="bg-white p-6 rounded-3xl shadow-sm border border-slate-100 flex items-center justify-between">
                        <div>
                            <div className="text-slate-400 font-medium text-xs uppercase tracking-wider mb-1">{stat.label}</div>
                            <div className="text-4xl font-extrabold text-slate-800">{stat.val}</div>
                            <div className="text-xs text-slate-400 mt-1">{stat.sub}</div>
                        </div>
                        <div className={`w-14 h-14 ${stat.bg} rounded-2xl flex items-center justify-center`}>
                            <stat.icon size={28} className={stat.color} />
                        </div>
                    </div>
                ))}
            </div>

            {/* Графік трендів */}
            <div className="grid md:grid-cols-2 gap-6 print:grid-cols-1">
                <Card className="p-6">
                    <h3 className="font-bold text-lg text-slate-800 mb-6 flex items-down gap-2"><TrendingUp className="text-indigo-500"/> Динаміка візитів (7 днів)</h3>
                    {safeStats.trends.length > 0 ? (
                        <div className="h-64 flex items-end gap-2 justify-between px-2 border-b border-slate-100 pb-2">
                            {safeStats.trends.map((t, i) => {
                                const height = (parseInt(t.count)/maxCount)*10;
                                return (
                                    <div key={i} className="flex-1 flex h-full flex-col justify-end items-center group relative">
                                        <div className="mb-2 opacity-0 group-hover:opacity-100 transition-opacity bg-slate-800 text-white text-xs py-1 px-2 rounded absolute -top-8">{t.count} візитів</div>
                                        <div style={{ height: `${height}%` }} className="w-full bg-indigo-500/80 print:bg-indigo-600 rounded-t-lg min-h-[4px]"></div>
                                        <div className="text-[10px] text-slate-400 mt-2 rotate-0 truncate w-full text-center">{t.date.slice(5)}</div>
                                    </div>
                                )
                            })}
                        </div>
                    ) : <div className="text-center text-slate-400 py-10">Немає даних за останні 7 днів</div>}
                </Card>

                {/* Топ діагнозів */}
                <Card className="p-6">
                    <h3 className="font-bold text-lg text-slate-800 mb-6 flex items-center gap-2"><PieChart className="text-purple-500"/> Популярні діагнози</h3>
                    <div className="space-y-4">
                        {safeStats.topDiagnoses.length > 0 ? safeStats.topDiagnoses.map((d, i) => (
                            <div key={i} className="relative">
                                <div className="flex justify-between text-sm font-medium mb-1 z-10 relative">
                                    <span className="text-slate-700">{d.name}</span>
                                    <span className="text-slate-500">{d.count} випадків</span>
                                </div>
                                <div className="w-full bg-slate-100 rounded-full h-2 overflow-hidden">
                                    <div className="bg-purple-500 h-full rounded-full" style={{width: `${(parseInt(d.count)/safeStats.diagnoses)*100}%`}}></div>
                                </div>
                            </div>
                        )) : <div className="text-center text-slate-400 py-10">Недостатньо даних</div>}
                    </div>
                </Card>
            </div>

            <div className="flex justify-end print:hidden">
                <Button onClick={handlePrint} icon={Printer} variant="secondary">Друк Звіту</Button>
            </div>
        </div>
    );
};

export default ReportsView;
