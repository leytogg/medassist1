import React, { useState, useEffect, useCallback } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { apiFetch } from '../utils/api.js';
import PageHeader from '../components/PageHeader.jsx';
import Button from '../components/Button.jsx';
import Modal from '../components/Modal.jsx';
import Card from '../components/Card.jsx';
import { Activity, Pill } from 'lucide-react';

const KnowledgeBaseView = ({ token, logAction }) => {
    const [tab, setTab] = useState('diseases');
    const [diseases, setDiseases] = useState([]);
    const [medications, setMedications] = useState([]);
    const [showModal, setShowModal] = useState(false);
    const [editItem, setEditItem] = useState(null);
    const [formData, setFormData] = useState({});

    const fetchData = useCallback(async () => {
        try {
            const [d, m] = await Promise.all([
                apiFetch('/diseases', 'GET', null, token),
                apiFetch('/medications', 'GET', null, token)
            ]);
            setDiseases(d);
            setMedications(m);
        } catch(e) { console.error(e); }
    }, [token]);

    useEffect(() => { fetchData(); }, [fetchData]);

    const handleCreate = () => { 
        setEditItem(null); 
        setFormData(tab === 'diseases' 
            ? { name: '', symptoms: '', baseProbability: 0.1 } 
            : { name: '', type: '', contraindications: '', incompatibleWith: '' }
        ); 
        setShowModal(true); 
    };
    
    const handleDelete = async (id) => {
        if (!window.confirm("Ви впевнені? Ця дія незворотня.")) return;
        try {
            await apiFetch(`/${tab}/${id}`, 'DELETE', null, token);
            fetchData();
            logAction(`Knowledge Base Delete`, `${tab}: ${id}`, "warning");
        } catch(e) { alert(e.message); }
    };

    const handleSave = async () => {
        try {
            const body = { ...formData };
            if(tab === 'diseases') {
                body.symptoms = typeof formData.symptoms === 'string' ? formData.symptoms.split(',').map(s=>s.trim()).filter(Boolean) : formData.symptoms;
                body.baseProbability = parseFloat(formData.baseProbability);
            } else {
                body.contraindications = typeof formData.contraindications === 'string' ? formData.contraindications.split(',').map(s=>s.trim()).filter(Boolean) : [];
                body.incompatibleWith = typeof formData.incompatibleWith === 'string' ? formData.incompatibleWith.split(',').map(s=>s.trim()).filter(Boolean) : [];
            }

            if(editItem) {
                await apiFetch(`/${tab}/${editItem.id}`, 'DELETE', null, token);
            }
            await apiFetch(`/${tab}`, 'POST', body, token);
            
            fetchData(); 
            setShowModal(false);
            logAction(`Knowledge Base Update`, `${tab}`, "info");
        } catch(e) { alert(e.message); }
    };

    return (
        <div className="space-y-6 animate-in fade-in">
             <PageHeader 
                title="Клінічна База Знань" 
                subtitle="Керування алгоритмами діагностики та довідниками"
                imageSrc="https://images.unsplash.com/photo-1576091160550-2173dba999ef?q=80&w=1170&auto=format&fit=crop"
            />
            
            <div className="flex flex-col md:flex-row justify-between items-center gap-4 bg-white p-4 rounded-2xl shadow-sm border border-slate-100">
                <div className="flex gap-2 bg-slate-100 p-1 rounded-xl">
                    {[{id:'diseases', label:'Хвороби', icon: Activity}, {id:'medications', label:'Ліки', icon: Pill}].map(t => (
                        <button key={t.id} onClick={() => setTab(t.id)} className={`flex items-center gap-2 px-6 py-2 rounded-lg text-sm font-bold transition-all ${tab===t.id ? 'bg-white text-indigo-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}>
                            <t.icon size={16}/> {t.label}
                        </button>
                    ))}
                </div>
                <Button onClick={handleCreate} icon={Plus}>Додати запис</Button>
            </div>

            <div className="grid gap-4">
                {(tab === 'diseases' ? diseases : medications).map(item => (
                    <Card key={item.id} className="p-6 flex justify-between items-start group hover:border-indigo-300">
                        <div>
                            <div className="font-bold text-lg text-slate-800 flex items-center gap-2 mb-2">
                                {item.name} 
                                {item.type && <span className="text-[10px] bg-indigo-50 px-2 py-0.5 rounded-full text-indigo-600 uppercase border border-indigo-100">{item.type}</span>}
                            </div>
                            <div className="text-sm text-slate-600 leading-relaxed max-w-2xl">
                                {tab === 'diseases' ? (
                                    <>
                                        <span className="font-bold text-slate-400">Симптоми:</span> {Array.isArray(item.symptoms) ? item.symptoms.join(', ') : item.symptoms}
                                        <div className="mt-1 text-slate-400 text-xs">Ймовірність за замовчуванням: {item.baseProbability * 100}%</div>
                                    </>
                                ) : (
                                    <>
                                        <div><span className="font-bold text-slate-400">Протипоказання:</span> {item.contraindications.length ? item.contraindications.join(', ') : '-'}</div>
                                    </>
                                )}
                            </div>
                        </div>
                        <Button variant="danger" onClick={() => handleDelete(item.id)} className="opacity-0 group-hover:opacity-100 transition-opacity p-2"><Trash2 size={16}/></Button>
                    </Card>
                ))}
            </div>
            
            {showModal && (
                <Modal title={editItem ? "Редагування" : `Нова ${tab === 'diseases' ? 'хвороба' : 'лікарська форма'}`} onClose={() => setShowModal(false)}>
                    <div className="space-y-4">
                        <input className="w-full p-3 bg-slate-50 rounded-xl border border-transparent focus:border-indigo-500 outline-none" placeholder="Назва..." value={formData.name} onChange={e=>setFormData({...formData, name: e.target.value})} />
                        {tab === 'diseases' ? (
                            <>
                                <textarea className="w-full p-3 bg-slate-50 rounded-xl border border-transparent focus:border-indigo-500 outline-none" rows="3" placeholder="Симптоми через кому..." value={formData.symptoms} onChange={e=>setFormData({...formData, symptoms: e.target.value})} />
                                <input type="number" step="0.01" max="1" min="0" className="w-full p-3 bg-slate-50 rounded-xl" placeholder="Ймовірність (0.1)" value={formData.baseProbability} onChange={e=>setFormData({...formData, baseProbability: e.target.value})} />
                            </>
                        ) : (
                            <>
                                <input className="w-full p-3 bg-slate-50 rounded-xl" placeholder="Тип" value={formData.type} onChange={e=>setFormData({...formData, type: e.target.value})} />
                                <textarea className="w-full p-3 bg-slate-50 rounded-xl" placeholder="Протипоказання..." value={formData.contraindications} onChange={e=>setFormData({...formData, contraindications: e.target.value})} />
                            </>
                        )}
                        <Button onClick={handleSave} className="w-full justify-center">Зберегти</Button>
                    </div>
                </Modal>
            )}
        </div>
    )
}

export default KnowledgeBaseView;