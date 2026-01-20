import React, { useState, useEffect } from 'react';
import { io } from 'socket.io-client';
import { CalendarDays, Plus, Clock, AlertCircle } from 'lucide-react';
import { apiFetch } from '../utils/api.js';
import PageHeader from '../components/PageHeader.jsx';
import Button from '../components/Button.jsx';
import Modal from '../components/Modal.jsx';

/* ---------- normalize ---------- */
const normalizeAppointment = (a) => {
    let dateStr = a.date;

    if (a.date instanceof Date) {
        dateStr = a.date.toLocaleDateString('en-CA');
    } else if (typeof dateStr === 'string' && dateStr.includes('T')) {
        const d = new Date(dateStr);
        dateStr = isNaN(d.getTime())
            ? dateStr.split('T')[0]
            : d.toLocaleDateString('en-CA');
    }

    return {
        id: Number(a.id),
        patientId: Number(a.patient_id || a.patientId),
        doctorId: Number(a.doctor_id || a.doctorId),
        time: a.time?.slice(0, 5),
        date: dateStr,
        type: a.type
    };
};

const CalendarView = ({ token, user, onLogAction }) => {
    const [appointments, setAppointments] = useState([]);
    const [patients, setPatients] = useState([]);
    const [doctors, setDoctors] = useState([]);

    const [selectedDoctorId, setSelectedDoctorId] = useState(
        user.role === 'doctor' ? user.id : ''
    );

    const [selectedDate, setSelectedDate] = useState(
        new Date().toISOString().split('T')[0]
    );

    const [showModal, setShowModal] = useState(false);
    const [formData, setFormData] = useState({
        id: null,
        patientId: '',
        time: '09:00',
        type: 'Первинний'
    });
    const [errorMsg, setErrorMsg] = useState('');

    /* ---------- data ---------- */
    useEffect(() => {
        const load = async () => {
            try {
                const reqs = [
                    apiFetch('/appointments', 'GET', null, token),
                    apiFetch('/patients', 'GET', null, token)
                ];

                if (user.role === 'admin') {
                    reqs.push(apiFetch('/users?role=doctor', 'GET', null, token));
                }

                const [apptData, patData, doctorsData] = await Promise.all(reqs);

                setAppointments(
                    Array.isArray(apptData)
                        ? apptData.map(normalizeAppointment)
                        : []
                );

                setPatients(Array.isArray(patData) ? patData : patData.data || []);
                if (doctorsData) setDoctors(doctorsData);
            } catch (e) {
                console.error(e);
            }
        };

        load();

        const socket = io('http://localhost:5000');

        socket.on('new_appointment', raw => {
            const a = normalizeAppointment(raw);
            setAppointments(prev =>
                prev.find(x => x.id === a.id) ? prev : [...prev, a]
            );
        });

        socket.on('update_appointment', raw => {
            const a = normalizeAppointment(raw);
            setAppointments(prev =>
                prev.map(x => (x.id === a.id ? a : x))
            );
        });

        socket.on('delete_appointment', id => {
            setAppointments(prev => prev.filter(a => a.id !== Number(id)));
        });

        return () => socket.disconnect();
    }, [token, user.role]);

    /* ---------- slots ---------- */
    const standardTimeSlots = [];
    for (let i = 8; i <= 19; i++) {
        standardTimeSlots.push(`${String(i).padStart(2, '0')}:00`);
        standardTimeSlots.push(`${String(i).padStart(2, '0')}:30`);
    }

    const dayAppointments = appointments.filter(a =>
        a.date === selectedDate &&
        Number(a.doctorId) === Number(selectedDoctorId)
    );

    const displaySlots = [...new Set([
        ...standardTimeSlots,
        ...dayAppointments.map(a => a.time)
    ])].sort();

    const getPatientName = id =>
        patients.find(p => p.id === Number(id))?.fullName || 'Невідомий';

    /* ---------- modal ---------- */
    const openCreate = (time = '09:00') => {
        setFormData({ id: null, patientId: '', time, type: 'Первинний' });
        setErrorMsg('');
        setShowModal(true);
    };

    const openEdit = (appt) => {
        setFormData(appt);
        setErrorMsg('');
        setShowModal(true);
    };

    const handleSave = async () => {
        if (!formData.patientId) return setErrorMsg('Оберіть пацієнта');

        try {
            const payload = {
                ...formData,
                date: selectedDate,
                patientId: Number(formData.patientId),
                doctorId: Number(selectedDoctorId)
            };

            let result;
            if (formData.id) {
                result = await apiFetch(`/appointments/${formData.id}`, 'PUT', payload, token);
                onLogAction('Update Appointment', `ID ${formData.id}`, 'info');
            } else {
                result = await apiFetch('/appointments', 'POST', payload, token);
                onLogAction('Create Appointment', selectedDate, 'success');
            }

            const normalized = { ...normalizeAppointment(result), date: selectedDate };

            setAppointments(prev =>
                formData.id
                    ? prev.map(a => a.id === normalized.id ? normalized : a)
                    : [...prev, normalized]
            );

            setShowModal(false);
        } catch (e) {
            setErrorMsg(e.message);
        }
    };

    /* ---------- render ---------- */
    return (
        <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4">
            <PageHeader
                title="Електронний Календар"
                subtitle="Планування візитів та керування часом"
                imageSrc="https://images.unsplash.com/photo-1506784365847-bbad939e9335?q=80&w=1168&auto=format&fit=crop"
            />

            {/* HEADER BAR */}
            <div className="flex flex-col md:flex-row justify-between items-center gap-4 bg-white p-4 rounded-2xl shadow-sm border border-slate-100">
                <div className="flex items-center gap-2">
                    <CalendarDays className="text-indigo-600"/>
                    <span className="font-bold text-slate-700">Обрана дата:</span>
                </div>

                <div className="flex items-center gap-3">
                    {user.role === 'admin' && (
                        <select
                            className="bg-slate-50 border border-slate-200 rounded-xl p-2.5 text-slate-700 font-medium"
                            value={selectedDoctorId}
                            onChange={e => setSelectedDoctorId(e.target.value)}
                        >
                            <option value="">Оберіть лікаря</option>
                            {doctors.map(d => (
                                <option key={d.id} value={d.id}>{d.name}</option>
                            ))}
                        </select>
                    )}

                    <input
                        type="date"
                        className="bg-slate-50 border border-slate-200 rounded-xl p-2.5 text-slate-700 font-medium focus:ring-2 focus:ring-indigo-500 outline-none"
                        value={selectedDate}
                        onChange={e => setSelectedDate(e.target.value)}
                    />

                    {user.role === 'doctor' && (
                        <Button
                            onClick={() => openCreate()}
                            icon={Plus}
                        >
                            Запис
                        </Button>
                    )}
                </div>
            </div>

            {/* CALENDAR */}
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                {displaySlots.map(time => {
                    const appt = dayAppointments.find(a => a.time === time);
                    const isDoctor = user.role === 'doctor';

                    return (
                        <div
                            key={time}
                            onClick={() => {
                                if (!isDoctor) return;
                                appt ? openEdit(appt) : openCreate(time);
                            }}
                            className={`p-4 rounded-2xl border transition-all relative group h-32 flex flex-col justify-between
                                ${isDoctor ? 'cursor-pointer' : 'cursor-default'}
                                ${appt
                                    ? 'bg-gradient-to-br from-indigo-50 to-blue-50 border-indigo-200 shadow-sm hover:shadow-md'
                                    : 'bg-white border-slate-100 hover:border-indigo-300 hover:shadow-sm'
                                }`}
                        >
                            <div className="flex justify-between items-start">
                                <span className={`font-mono text-sm font-bold ${appt ? 'text-indigo-700' : 'text-slate-400'}`}>
                                    {time}
                                </span>
                                {appt && (
                                    <span className="text-[10px] uppercase font-bold tracking-wider text-indigo-600 bg-white/60 px-2 py-0.5 rounded-full">
                                        {appt.type}
                                    </span>
                                )}
                            </div>

                            {appt ? (
                                <div>
                                    <div className="font-bold text-slate-800 text-sm truncate">
                                        {getPatientName(appt.patientId)}
                                    </div>
                                    <div className="text-xs text-slate-500">Заплановано</div>
                                </div>
                            ) : (
                                <div className={`flex items-center justify-center h-full transition-opacity
                                    ${isDoctor ? 'opacity-0 group-hover:opacity-100' : 'opacity-0'}
                                `}>
                                    <div className="bg-indigo-100 text-indigo-600 p-2 rounded-full">
                                        <Plus size={20}/>
                                    </div>
                                </div>
                            )}
                        </div>
                    );
                })}
            </div>

            {/* MODAL */}
            {showModal && (
                <Modal
                    title={formData.id ? 'Редагування візиту' : 'Новий візит'}
                    onClose={() => setShowModal(false)}
                >
                    {errorMsg && (
                        <div className="bg-red-50 text-red-600 p-3 rounded-xl text-sm flex items-center gap-2 border border-red-100">
                            <AlertCircle size={16}/> {errorMsg}
                        </div>
                    )}

                    <select
                        className="w-full p-3 bg-slate-50 rounded-xl mt-4"
                        value={formData.patientId}
                        onChange={e => setFormData({ ...formData, patientId: e.target.value })}
                    >
                        <option value="">Оберіть пацієнта</option>
                        {patients.filter(p => p.status === 'active').map(p => (
                            <option key={p.id} value={p.id}>{p.fullName}</option>
                        ))}
                    </select>

                    <input
                        type="time"
                        className="w-full p-3 bg-slate-50 rounded-xl mt-3 font-mono"
                        value={formData.time}
                        onChange={e => setFormData({ ...formData, time: e.target.value })}
                    />

                    <Button onClick={handleSave} className="w-full mt-4">
                        Зберегти
                    </Button>
                </Modal>
            )}
        </div>
    );
};

export default CalendarView;
