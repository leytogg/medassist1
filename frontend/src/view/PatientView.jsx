import React, { useState, useEffect, useCallback } from 'react';
import { Search, Archive, Calendar, Pill, Plus, AlertCircle, User, Phone, Activity } from 'lucide-react';
import { apiFetch } from '../utils/api.js';
import PageHeader from '../components/PageHeader.jsx';
import Button from '../components/Button.jsx';
import Card from '../components/Card.jsx';
import Modal from '../components/Modal.jsx';
import formatDate from '../utils/formatDate.js';

const PatientView = ({ token, user, onSelect, logAction }) => {
    const [patients, setPatients] = useState([]);
    const [term, setTerm] = useState('');
    const [showArchived, setShowArchived] = useState(false);
    const [doctors, setDoctors] = useState([]);
    const [selectedDoctorId, setSelectedDoctorId] = useState(null);

    const [showModal, setShowModal] = useState(false);
    const [errorMsg, setErrorMsg] = useState('');
    const [formData, setFormData] = useState({
        fullName: '',
        dob: '',
        gender: 'Чоловік',
        phone: '',
        allergies: '',
        chronicConditions: ''
    });

    const loadPatients = useCallback(async () => {
        try {
            const data = await apiFetch('/patients', 'GET', null, token);
            setPatients(data.data || data); 
        } catch(e) { console.error(e); }
    }, [token]);

    useEffect(() => { loadPatients(); }, [loadPatients]);

    // If admin, load doctors for assignment when creating a patient
    useEffect(() => {
        if (user && user.role === 'admin') {
            apiFetch('/users', 'GET', null, token).then(setDoctors).catch(() => setDoctors([]));
        }
    }, [user, token]);

    const handleOpenCreate = () => {
        setFormData({
            fullName: '',
            dob: '',
            gender: 'Чоловік',
            phone: '',
            allergies: '',
            chronicConditions: ''
        });
        setErrorMsg('');
        setShowModal(true);
    };

    const handleSave = async () => {
        if (!formData.fullName) return setErrorMsg("Введіть ПІБ пацієнта");

        try {
            const payload = {
                ...formData,
                allergies: formData.allergies ? formData.allergies.split(',').map(s => s.trim()).filter(Boolean) : [],
                chronicConditions: formData.chronicConditions ? formData.chronicConditions.split(',').map(s => s.trim()).filter(Boolean) : []
            };

            // If admin, include selected doctor
            if (user && user.role === 'admin') payload.doctorId = selectedDoctorId;

            await apiFetch('/patients', 'POST', payload, token);
            logAction("Create Patient", `Name: ${formData.fullName}`, "success");
            
            loadPatients();
            setShowModal(false);
        } catch(e) { 
            setErrorMsg(e.message); 
        }
    };

    const filtered = patients.filter(p => (showArchived ? true : p.status === 'active') && p.fullName.toLowerCase().includes(term.toLowerCase()));

    return (
        <div className="space-y-6 animate-in fade-in">
            <PageHeader 
                title="Реєстр Пацієнтів" 
                subtitle="База даних медичних карток"
                imageSrc="https://images.unsplash.com/photo-1519494026892-80bbd2d6fd0d?q=80&w=1153&auto=format&fit=crop"
            />

            <div className="flex flex-col md:flex-row justify-between items-center gap-4 bg-white p-4 rounded-3xl shadow-sm border border-slate-100 print:hidden">
                <div className="relative flex-1 w-full">
                    <Search className="absolute left-3 top-3.5 text-slate-400" size={20} />
                    <input className="w-full pl-10 pr-4 py-3 bg-slate-50 border-none rounded-xl focus:ring-2 focus:ring-indigo-500 transition-all" placeholder="Пошук за ім'ям..." value={term} onChange={e=>setTerm(e.target.value)} />
                </div>
                <div className="flex gap-3">
                    <Button variant={showArchived ? "primary" : "secondary"} onClick={() => setShowArchived(!showArchived)} icon={Archive}>{showArchived ? 'Сховати архів' : 'Показати архів'}</Button>
                    <Button onClick={handleOpenCreate} icon={Plus}>Новий пацієнт</Button>
                </div>
            </div>

            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5 print:grid-cols-2">
                {filtered.map(p => (
                    <Card key={p.id} onClick={() => onSelect(p)} className="p-6 cursor-pointer group relative overflow-hidden print:border print:shadow-none">
                        <div className="absolute top-0 right-0 w-24 h-24 bg-gradient-to-br from-indigo-50 to-transparent rounded-bl-full -mr-4 -mt-4 transition-transform group-hover:scale-110 print:hidden"></div>
                        <div className="relative">
                            <div className="flex justify-between items-start mb-4">
                                <div className={`w-12 h-12 rounded-2xl flex items-center justify-center text-lg font-bold ${p.gender === 'Чоловік' ? 'bg-blue-50 text-blue-600' : 'bg-pink-50 text-pink-600'}`}>
                                    {p.fullName[0]}
                                </div>
                                {p.status === 'archived' && <span className="bg-slate-100 text-slate-500 text-[10px] px-2 py-1 rounded-full uppercase font-bold border border-slate-200">В архіві</span>}
                            </div>
                            <h3 className="font-bold text-lg text-slate-800 mb-1 group-hover:text-indigo-600 transition-colors">{p.fullName}</h3>
                            <div className="text-sm text-slate-500 space-y-1">
                                <div className="flex items-center gap-2"><Calendar size={14}/> {p.dob ? formatDate(p.dob) : 'Дата н/в'}</div>
                                <div className="flex items-center gap-2"><Pill size={14}/> {p.phone || 'Не вказано'}</div>
                            </div>
                        </div>
                    </Card>
                ))}
            </div>

            {/* Модальне вікно створення пацієнта */}
            {showModal && (
                <Modal title="Нова картка пацієнта" onClose={() => setShowModal(false)}>
                    <div className="space-y-5">
                        {errorMsg && <div className="bg-red-50 text-red-600 p-3 rounded-xl text-sm flex items-center gap-2 border border-red-100"><AlertCircle size={16}/> {errorMsg}</div>}
                        
                        <div className="space-y-1">
                            <label className="text-xs font-bold text-slate-500 uppercase tracking-wider ml-1">ПІБ Пацієнта *</label>
                            <div className="relative">
                                <User className="absolute left-3 top-3.5 text-slate-400 pointer-events-none" size={18} />
                                <input 
                                    className="w-full pl-10 pr-4 py-3 bg-slate-50 border-transparent rounded-xl focus:bg-white focus:ring-2 focus:ring-indigo-500 transition-all"
                                    placeholder="Прізвище Ім'я По-батькові"
                                    value={formData.fullName} 
                                    onChange={e => setFormData({...formData, fullName: e.target.value})}
                                />
                            </div>
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-1">
                                <label className="text-xs font-bold text-slate-500 uppercase tracking-wider ml-1">Дата народження</label>
                                <input 
                                    type="date"
                                    className="w-full p-3 bg-slate-50 border-transparent rounded-xl focus:bg-white focus:ring-2 focus:ring-indigo-500 transition-all text-slate-700"
                                    value={formData.dob} 
                                    onChange={e => setFormData({...formData, dob: e.target.value})}
                                />
                            </div>
                            <div className="space-y-1">
                                <label className="text-xs font-bold text-slate-500 uppercase tracking-wider ml-1">Стать</label>
                                <select 
                                    className="w-full p-3 bg-slate-50 border-transparent rounded-xl focus:bg-white focus:ring-2 focus:ring-indigo-500 transition-all"
                                    value={formData.gender} 
                                    onChange={e => setFormData({...formData, gender: e.target.value})}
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
                                    placeholder="+380..."
                                    value={formData.phone} 
                                    onChange={e => setFormData({...formData, phone: e.target.value})}
                                />
                            </div>
                        </div>

                        <div className="space-y-1">
                            <label className="text-xs font-bold text-slate-500 uppercase tracking-wider ml-1">Алергії (через кому)</label>
                            <div className="relative">
                                <AlertCircle className="absolute left-3 top-3.5 text-slate-400 pointer-events-none" size={18} />
                                <textarea 
                                    className="w-full pl-10 pr-4 py-3 bg-slate-50 border-transparent rounded-xl focus:bg-white focus:ring-2 focus:ring-indigo-500 transition-all min-h-[80px]"
                                    placeholder="Мед, Пилок, Пеніцилін..."
                                    value={formData.allergies} 
                                    onChange={e => setFormData({...formData, allergies: e.target.value})}
                                />
                            </div>
                        </div>

                        {user && user.role === 'admin' && (
                            <div className="space-y-1">
                                <label className="text-xs font-bold text-slate-500 uppercase tracking-wider ml-1">Призначити лікаря</label>
                                <select className="w-full p-3 bg-slate-50 rounded-xl" value={selectedDoctorId || ''} onChange={e => setSelectedDoctorId(e.target.value)}>
                                    <option value="">-- Виберіть лікаря --</option>
                                    {doctors.map(d => <option key={d.id} value={d.id}>{d.name || d.username}</option>)}
                                </select>
                            </div>
                        )}

                        <div className="space-y-1">
                            <label className="text-xs font-bold text-slate-500 uppercase tracking-wider ml-1">Хронічні стани</label>
                            <div className="relative">
                                <Activity className="absolute left-3 top-3.5 text-slate-400 pointer-events-none" size={18} />
                                <textarea 
                                    className="w-full pl-10 pr-4 py-3 bg-slate-50 border-transparent rounded-xl focus:bg-white focus:ring-2 focus:ring-indigo-500 transition-all min-h-[80px]"
                                    placeholder="Діабет, Гіпертонія..."
                                    value={formData.chronicConditions} 
                                    onChange={e => setFormData({...formData, chronicConditions: e.target.value})}
                                />
                            </div>
                        </div>

                        <div className="pt-4 border-t border-slate-100">
                            <Button onClick={handleSave} className="w-full justify-center shadow-lg shadow-indigo-200">
                                Створити картку
                            </Button>
                        </div>
                    </div>
                </Modal>
            )}
        </div>
    )
}

export default PatientView;