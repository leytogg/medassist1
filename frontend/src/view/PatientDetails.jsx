import React, { useState, useEffect } from 'react';
import { ChevronRight, Archive, RotateCcw, Activity, User, Save, Edit, Trash2, Phone, AlertCircle } from 'lucide-react';
import { apiFetch } from '../utils/api.js';
import Button from '../components/Button.jsx';
import Card from '../components/Card.jsx';
import Modal from '../components/Modal.jsx';
import formatDate from '../utils/formatDate.js';

import { useParams } from 'react-router-dom';

const PatientDetails = ({ patient, token, onBack, logAction }) => {
    const { id } = useParams();
    const [symptoms, setSymptoms] = useState('');
    const [analysisResults, setAnalysisResults] = useState(null);
    const [diagnosis, setDiagnosis] = useState('');
    const [treatment, setTreatment] = useState('');
    const [localPatient, setLocalPatient] = useState(null);
    const [diseasesDB, setDiseasesDB] = useState([]);
    const [notFound, setNotFound] = useState(false);

    useEffect(() => {
        if (!id) return;

        apiFetch(`/patients/${id}`, 'GET', null, token)
            .then(setLocalPatient)
            .catch(() => setNotFound(true));
    }, [id, token]);

    const [showEditModal, setShowEditModal] = useState(false);
    const [editForm, setEditForm] = useState({});

    useEffect(() => {
        apiFetch('/diseases', 'GET', null, token).then(setDiseasesDB);
    }, [token]);

    const runAnalysis = () => {
        if(!symptoms) return;
        const input = symptoms.toLowerCase().split(',').map(s=>s.trim());
        const res = diseasesDB.map(d => {
            const matches = d.symptoms.filter(s => input.some(i => s.includes(i) || i.includes(s))).length;
            const prob = d.symptoms.length > 0 ? (matches / d.symptoms.length) * 100 + d.baseProbability * 100 : 0;
            return { ...d, prob };
        }).filter(d => d.prob > 20).sort((a,b) => b.prob - a.prob);
        setAnalysisResults(res);
        logAction('Diagnostics Run', 'Система аналізу', 'info', `Symptoms: ${symptoms}`);
    };

    const handleSaveVisit = async () => {
        if(!diagnosis) return alert('Діагноз?');
        try {
            await apiFetch(`/patients/${localPatient.id}/history`, 'POST', {
                date: new Date().toISOString().split('T')[0],
                diagnosis,
                treatment,
                symptoms
            }, token);
            alert('Збережено');
            logAction('Save Visit', `Patient #${localPatient.id}`, 'success');
            setSymptoms(''); setAnalysisResults(null); setTreatment(''); setDiagnosis('');
            
            // Оновлюємо історію локально (в ідеалі треба перезавантажити пацієнта)
            // Тут ми просто додамо запис в масив для відображення без запиту
            const newHistoryItem = { date: new Date().toISOString().split('T')[0], diagnosis, treatment, symptoms };
            setLocalPatient(prev => ({ ...prev, history: [newHistoryItem, ...(prev.history || [])] }));

        } catch(e) { alert(e.message); }
    }

    const handleArchive = async () => {
        try {
            const res = await apiFetch(`/patients/${localPatient.id}/archive`, 'PUT', null, token);
            setLocalPatient(p => ({...p, status: res.status}));
            logAction('Archive Toggle', `Patient #${localPatient.id}`, 'warning');
        } catch(e) { alert(e.message); }
    }

    // --- ЛОГІКА ВИДАЛЕННЯ ---
    const handleDelete = async () => {
        if (window.confirm(`Ви впевнені, що хочете назавжди видалити картку пацієнта "${localPatient.fullName}"?`)) {
            try {
                await apiFetch(`/patients/${localPatient.id}`, 'DELETE', null, token);
                logAction('Delete Patient', `ID: ${localPatient.id}`, 'critical');
                onBack(); // Повертаємось до списку
            } catch (e) {
                alert(`Помилка видалення: ${e.message}`);
            }
        }
    }

    // --- ЛОГІКА РЕДАГУВАННЯ ---
    const startEdit = () => {
        setEditForm({
            fullName: localPatient.fullName,
            dob: localPatient.dob ? localPatient.dob.split('T')[0] : '',
            gender: localPatient.gender,
            phone: localPatient.phone || '',
            allergies: localPatient.allergies ? localPatient.allergies.join(', ') : '',
            chronicConditions: localPatient.chronicConditions ? localPatient.chronicConditions.join(', ') : ''
        });
        setShowEditModal(true);
    }

    const saveEdit = async () => {
        try {
            const payload = {
                ...editForm,
                allergies: editForm.allergies.split(',').map(s => s.trim()).filter(Boolean),
                chronicConditions: editForm.chronicConditions.split(',').map(s => s.trim()).filter(Boolean)
            };

            const updated = await apiFetch(`/patients/${localPatient.id}`, 'PUT', payload, token);
            setLocalPatient(updated); // Оновлюємо дані на сторінці
            logAction('Update Patient', `ID: ${localPatient.id}`, 'info');
            setShowEditModal(false);
        } catch (e) {
            alert(`Помилка оновлення: ${e.message}`);
        }
    }

    if (notFound) {
        return (
            <div className="p-10 text-center text-red-500">
                Пацієнта не знайдено
            </div>
        );
    }

    if (!localPatient) {
        return (
            <div className="flex justify-center p-10 text-slate-400">
                Завантаження даних пацієнта…
            </div>
        );
    }


    return (
        <div className="space-y-6 animate-in slide-in-from-right-8 duration-300">
            {/* Header */}
            <div className="flex items-center gap-4 mb-6 print:hidden">
                <button onClick={onBack} className="w-10 h-10 rounded-full bg-white border border-slate-200 flex items-center justify-center hover:bg-slate-50 transition"><ChevronRight className="rotate-180 text-slate-600"/></button>
                <div>
                    <h1 className="text-2xl font-bold text-slate-800">{localPatient.fullName}</h1>
                    <div className="text-slate-500 text-sm">{localPatient.gender} • ID: {localPatient.id}</div>
                </div>
                <div className="ml-auto flex gap-2">
                    <Button variant="secondary" onClick={startEdit} icon={Edit}>Редагувати</Button>
                    <Button 
                        variant={localPatient.status === 'archived' ? "success" : "secondary"} 
                        onClick={handleArchive} 
                        icon={localPatient.status === 'archived' ? RotateCcw : Archive}
                    >
                        {localPatient.status === 'archived' ? "Відновити" : "Архів"}
                    </Button>
                    <Button variant="danger" onClick={handleDelete} icon={Trash2}>Видалити</Button>
                </div>
            </div>

            <div className="grid lg:grid-cols-3 gap-6 print:block">
                {/* Left Column: Diagnostics & History */}
                <div className="lg:col-span-2 space-y-6">
                    <Card className="p-6 print:hidden">
                        <h3 className="font-bold text-lg text-slate-800 mb-4 flex items-center gap-2"><Activity className="text-indigo-500"/> Клінічний огляд & Система аналізу</h3>
                        <div className="flex gap-3 mb-6">
                            <input className="flex-1 p-3 bg-slate-50 rounded-xl border-transparent focus:bg-white focus:ring-2 focus:ring-indigo-500 transition-all" placeholder="Симптоми (наприклад: температура, кашель...)" value={symptoms} onChange={e=>setSymptoms(e.target.value)} />
                            <Button onClick={runAnalysis} icon={Activity}>Аналіз</Button>
                        </div>
                        
                        {analysisResults && (
                            <div className="mb-6 space-y-2 bg-slate-50 p-4 rounded-2xl border border-slate-100">
                                <div className="text-xs font-bold text-slate-400 uppercase">Системні рекомендації</div>
                                {analysisResults.map((r, i) => (
                                    <div key={i} onClick={() => setDiagnosis(r.name)} className={`flex justify-between p-3 rounded-xl cursor-pointer transition-all ${diagnosis === r.name ? 'bg-indigo-100 text-indigo-700' : 'bg-white hover:bg-indigo-50 text-slate-700'}`}>
                                        <span className="font-medium">{r.name}</span>
                                        <span className="font-bold">{Math.round(r.prob)}%</span>
                                    </div>
                                ))}
                            </div>
                        )}

                        <div className="space-y-4 pt-4 border-t border-slate-100">
                             <input className="w-full p-3 bg-slate-50 rounded-xl" placeholder="Встановлений діагноз" value={diagnosis} onChange={e=>setDiagnosis(e.target.value)} />
                             <textarea className="w-full p-3 bg-slate-50 rounded-xl" rows="3" placeholder="План лікування..." value={treatment} onChange={e=>setTreatment(e.target.value)} />
                             <div className="flex justify-end gap-3">
                                 <Button onClick={handleSaveVisit} icon={Save}>Зберегти візит</Button>
                             </div>
                        </div>
                    </Card>

                    <Card className="p-6 print:border-none print:shadow-none print:p-0">
                        <h3 className="font-bold text-lg text-slate-800 mb-4">Історія хвороби</h3>
                        <div className="space-y-4">
                            {localPatient.history && localPatient.history.length > 0 ? localPatient.history.map((h, i) => (
                                <div key={i} className="p-4 bg-slate-50 rounded-2xl border border-slate-100 print:border-gray-300 print:mb-4">
                                    <div className="flex justify-between mb-2">
                                        <span className="font-bold text-slate-800">{h.diagnosis}</span>
                                        <span className="text-xs bg-white px-2 py-1 rounded border text-slate-500">{h.date}</span>
                                    </div>
                                    <div className="text-sm text-slate-600 mb-1"><span className="font-bold">Лікування:</span> {h.treatment}</div>
                                    <div className="text-xs text-slate-400">Скарги: {h.symptoms}</div>
                                </div>
                            )) : <div className="text-slate-400 text-center py-4">Історія порожня</div>}
                        </div>
                    </Card>
                </div>
                
                {/* Right Column: Profile Info */}
                <div className="space-y-6 print:hidden">
                    <Card className="p-6 bg-gradient-to-br from-slate-800 to-slate-900 text-white border-none">
                        <div className="flex items-center gap-3 mb-6">
                            <div className="w-12 h-12 bg-white/10 rounded-full flex items-center justify-center"><User/></div>
                            <div>
                                <div className="font-bold text-lg">Картка</div>
                                <div className="text-slate-400 text-sm">Персональні дані</div>
                            </div>
                        </div>
                        <div className="space-y-4 text-sm text-slate-300">
                            <div className="flex justify-between border-b border-white/10 pb-2"><span>Телефон</span> <span className="text-white">{localPatient.phone || '-'}</span></div>
                            <div className="flex justify-between border-b border-white/10 pb-2"><span>Статус</span> <span className={`${localPatient.status === 'active' ? 'text-green-400' : 'text-orange-400'} capitalize`}>{localPatient.status}</span></div>
                            <div className="flex justify-between border-b border-white/10 pb-2"><span>Дата нар.</span> <span className="text-white">{localPatient.dob ? formatDate(localPatient.dob) : 'Дата н/в'}</span></div>
                            <div className="flex justify-between border-b border-white/10 pb-2"><span>Лікар</span> <span className="text-white">{localPatient.doctorName || '-'}</span></div>
                            
                            <div className="pt-2">
                                <span className="block text-xs uppercase text-slate-500 font-bold mb-2">Алергії</span>
                                <div className="flex flex-wrap gap-2">
                                    {localPatient.allergies && localPatient.allergies.length > 0 
                                        ? localPatient.allergies.map((a,i) => <span key={i} className="px-2 py-1 bg-red-500/20 text-red-300 rounded text-xs">{a}</span>)
                                        : <span className="text-slate-500 text-xs italic">Немає даних</span>
                                    }
                                </div>
                            </div>

                            <div className="pt-2">
                                <span className="block text-xs uppercase text-slate-500 font-bold mb-2">Хронічні стани</span>
                                <div className="flex flex-wrap gap-2">
                                    {localPatient.chronicConditions && localPatient.chronicConditions.length > 0 
                                        ? localPatient.chronicConditions.map((c,i) => <span key={i} className="px-2 py-1 bg-orange-500/20 text-orange-300 rounded text-xs">{c}</span>)
                                        : <span className="text-slate-500 text-xs italic">Немає даних</span>
                                    }
                                </div>
                            </div>
                        </div>
                    </Card>
                </div>
            </div>

            {/* Modal for Editing */}
            {showEditModal && (
                <Modal title="Редагування даних пацієнта" onClose={() => setShowEditModal(false)}>
                    <div className="space-y-5">
                        <div className="space-y-1">
                            <label className="text-xs font-bold text-slate-500 uppercase tracking-wider ml-1">ПІБ Пацієнта</label>
                            <div className="relative">
                                <User className="absolute left-3 top-3.5 text-slate-400 pointer-events-none" size={18} />
                                <input 
                                    className="w-full pl-10 pr-4 py-3 bg-slate-50 border-transparent rounded-xl focus:bg-white focus:ring-2 focus:ring-indigo-500 transition-all"
                                    value={editForm.fullName} 
                                    onChange={e => setEditForm({...editForm, fullName: e.target.value})}
                                />
                            </div>
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-1">
                                <label className="text-xs font-bold text-slate-500 uppercase tracking-wider ml-1">Дата народження</label>
                                <input 
                                    type="date"
                                    className="w-full p-3 bg-slate-50 border-transparent rounded-xl focus:bg-white focus:ring-2 focus:ring-indigo-500 transition-all text-slate-700"
                                    value={editForm.dob} 
                                    onChange={e => setEditForm({...editForm, dob: e.target.value})}
                                />
                            </div>
                            <div className="space-y-1">
                                <label className="text-xs font-bold text-slate-500 uppercase tracking-wider ml-1">Стать</label>
                                <select 
                                    className="w-full p-3 bg-slate-50 border-transparent rounded-xl focus:bg-white focus:ring-2 focus:ring-indigo-500 transition-all"
                                    value={editForm.gender} 
                                    onChange={e => setEditForm({...editForm, gender: e.target.value})}
                                >
                                    <option>Чоловік</option>
                                    <option>Жінка</option>
                                </select>
                            </div>
                        </div>

                        <div className="space-y-1">
                            <label className="text-xs font-bold text-slate-500 uppercase tracking-wider ml-1">Телефон</label>
                            <div className="relative">
                                <Phone className="absolute left-3 top-3.5 text-slate-400 pointer-events-none" size={18} />
                                <input 
                                    className="w-full pl-10 pr-4 py-3 bg-slate-50 border-transparent rounded-xl focus:bg-white focus:ring-2 focus:ring-indigo-500 transition-all"
                                    value={editForm.phone} 
                                    onChange={e => setEditForm({...editForm, phone: e.target.value})}
                                />
                            </div>
                        </div>

                        <div className="space-y-1">
                            <label className="text-xs font-bold text-slate-500 uppercase tracking-wider ml-1">Алергії (через кому)</label>
                            <div className="relative">
                                <AlertCircle className="absolute left-3 top-3.5 text-slate-400 pointer-events-none" size={18} />
                                <textarea 
                                    className="w-full pl-10 pr-4 py-3 bg-slate-50 border-transparent rounded-xl focus:bg-white focus:ring-2 focus:ring-indigo-500 transition-all min-h-[80px]"
                                    value={editForm.allergies} 
                                    onChange={e => setEditForm({...editForm, allergies: e.target.value})}
                                />
                            </div>
                        </div>

                        <div className="space-y-1">
                            <label className="text-xs font-bold text-slate-500 uppercase tracking-wider ml-1">Хронічні стани</label>
                            <div className="relative">
                                <Activity className="absolute left-3 top-3.5 text-slate-400 pointer-events-none" size={18} />
                                <textarea 
                                    className="w-full pl-10 pr-4 py-3 bg-slate-50 border-transparent rounded-xl focus:bg-white focus:ring-2 focus:ring-indigo-500 transition-all min-h-[80px]"
                                    value={editForm.chronicConditions} 
                                    onChange={e => setEditForm({...editForm, chronicConditions: e.target.value})}
                                />
                            </div>
                        </div>

                        <div className="pt-4 border-t border-slate-100">
                            <Button onClick={saveEdit} className="w-full justify-center shadow-lg shadow-indigo-200">
                                Зберегти зміни
                            </Button>
                        </div>
                    </div>
                </Modal>
            )}
        </div>
    )
}

export default PatientDetails;