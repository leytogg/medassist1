import React, { useState, useEffect, useCallback } from 'react';
import { Search, RefreshCw } from 'lucide-react';
import { apiFetch } from '../utils/api.js';
import PageHeader from '../components/PageHeader.jsx';
import Button from '../components/Button.jsx';

const AuditLogView = ({ token, onRefreshLogs }) => {
    const [logs, setLogs] = useState([]);
    const [search, setSearch] = useState('');
    const [selectedLog, setSelectedLog] = useState(null);

    const fetchLogs = useCallback(async () => {
        try {
            const data = await apiFetch('/logs', 'GET', null, token);
            setLogs(data);
        } catch(e) { console.error(e); }
    }, [token]);

    useEffect(() => { fetchLogs(); }, [fetchLogs]);

    const filteredLogs = logs.filter(log => 
        log.user.toLowerCase().includes(search.toLowerCase()) || 
        log.action.toLowerCase().includes(search.toLowerCase())
    );

    const getSeverityColor = (s) => {
        switch(s) {
            case 'critical': return 'bg-red-100 text-red-700 border-red-200';
            case 'warning': return 'bg-orange-100 text-orange-700 border-orange-200';
            case 'success': return 'bg-green-100 text-green-700 border-green-200';
            default: return 'bg-blue-100 text-blue-700 border-blue-200';
        }
    };

    return (
        <div className="space-y-6 animate-in fade-in">
             <PageHeader 
                title="Журнал Аудиту" 
                subtitle="Моніторинг безпеки та дій користувачів (HIPAA)"
                imageSrc="https://images.unsplash.com/photo-1550751827-4bd374c3f58b?q=80&w=1170&auto=format&fit=crop"
            />

            <div className="bg-white p-4 rounded-2xl shadow-sm border border-slate-100 flex justify-between items-center">
                 <div className="relative w-64">
                    <Search className="absolute left-3 top-2.5 text-slate-400" size={18} />
                    <input className="w-full pl-10 pr-4 py-2 bg-slate-50 border-none rounded-xl focus:ring-2 focus:ring-indigo-500 text-sm" placeholder="Пошук..." value={search} onChange={(e) => setSearch(e.target.value)}/>
                </div>
                <Button icon={RefreshCw} onClick={fetchLogs}>Оновити</Button>
            </div>

            <div className="bg-white rounded-3xl shadow-sm border border-slate-100 overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full text-sm text-left">
                        <thead className="bg-slate-50/80 text-slate-500 font-bold border-b border-slate-100">
                            <tr>
                                <th className="p-5">Час</th>
                                <th className="p-5">Рівень</th>
                                <th className="p-5">Користувач</th>
                                <th className="p-5">Дія</th>
                                <th className="p-5">Деталі</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-50">
                            {filteredLogs.map(log => (
                                <tr key={log.id} className="hover:bg-slate-50/80 transition-colors">
                                    <td className="p-5 font-mono text-slate-400 text-xs">{log.timestamp.replace('T', ' ').slice(0,19)}</td>
                                    <td className="p-5"><span className={`px-2 py-1 rounded text-xs font-bold uppercase ${getSeverityColor(log.severity)}`}>{log.severity}</span></td>
                                    <td className="p-5 font-bold text-slate-700">{log.user}</td>
                                    <td className="p-5 text-slate-800">{log.action}</td>
                                    <td className="p-5 text-slate-500 text-xs truncate max-w-xs">{JSON.stringify(log.details)}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
};

export default AuditLogView;