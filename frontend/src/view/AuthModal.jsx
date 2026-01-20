import React, { useState } from 'react';
import { X, User, Lock, ArrowRight, Shield, Stethoscope, AlertCircle, RefreshCw } from 'lucide-react';

const AuthModal = ({ isOpen, onClose, onLogin, initialRole = 'doctor' }) => {
    const [role, setRole] = useState(initialRole);
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [isLoading, setIsLoading] = useState(false);

    if (!isOpen) return null;

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setIsLoading(true);

        try {
            await onLogin({ username, password });
            onClose();
        } catch (err) {
            setError(err.message || 'Помилка авторизації');
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-md flex items-center justify-center p-4 z-50 animate-in fade-in zoom-in-95 duration-200">
            <div className="bg-white rounded-[2rem] shadow-2xl w-full max-w-md overflow-hidden relative border border-white/20">
                <button onClick={onClose} className="absolute top-4 right-4 p-2 bg-slate-100 rounded-full text-slate-400 hover:text-slate-600 transition z-10">
                    <X size={20} />
                </button>
                
                <div className="p-8 pb-6">
                    <div className="flex justify-center mb-6">
                        <div className={`p-4 rounded-2xl shadow-lg transition-colors duration-300 ${role === 'admin' ? 'bg-purple-600 shadow-purple-200' : 'bg-indigo-600 shadow-indigo-200'}`}>
                            {role === 'admin' ? <Shield className="text-white" size={32}/> : <Stethoscope className="text-white" size={32}/>}
                        </div>
                    </div>
                    <h2 className="text-2xl font-bold text-center text-slate-800 mb-2">
                        {role === 'admin' ? 'Панель Адміністратора' : 'Кабінет Лікаря'}
                    </h2>
                    <p className="text-center text-slate-500 text-sm mb-6">
                        Введіть свої облікові дані для доступу до системи MedAssist
                    </p>

                    <div className="flex p-1 bg-slate-100 rounded-xl mb-6">
                        <button type="button" onClick={() => setRole('doctor')} className={`flex-1 py-2 text-sm font-medium rounded-lg transition-all ${role === 'doctor' ? 'bg-white text-indigo-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}>Лікар</button>
                        <button type="button" onClick={() => setRole('admin')} className={`flex-1 py-2 text-sm font-medium rounded-lg transition-all ${role === 'admin' ? 'bg-white text-purple-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}>Адмін</button>
                    </div>

                    <form onSubmit={handleSubmit} className="space-y-4">
                        <div className="space-y-1">
                            <label className="text-xs font-bold text-slate-500 uppercase ml-1">Логін</label>
                            <div className="relative">
                                <User className="absolute left-3 top-3 text-slate-400" size={18} />
                                <input type="text" className="w-full pl-10 pr-4 py-3 bg-slate-50 border-2 border-transparent focus:bg-white focus:border-indigo-500 rounded-xl outline-none transition-all font-medium text-slate-700" placeholder={role === 'admin' ? "admin" : "doctor"} value={username} onChange={(e) => setUsername(e.target.value)} />
                            </div>
                        </div>
                        <div className="space-y-1">
                            <label className="text-xs font-bold text-slate-500 uppercase ml-1">Пароль</label>
                            <div className="relative">
                                <Lock className="absolute left-3 top-3 text-slate-400" size={18} />
                                <input type="password" className="w-full pl-10 pr-4 py-3 bg-slate-50 border-2 border-transparent focus:bg-white focus:border-indigo-500 rounded-xl outline-none transition-all font-medium text-slate-700" placeholder="••••••" value={password} onChange={(e) => setPassword(e.target.value)} />
                            </div>
                        </div>

                        {error && <div className="bg-red-50 text-red-600 p-3 rounded-xl text-sm flex items-center gap-2 animate-in slide-in-from-top-2 border border-red-100"><AlertCircle size={16} /> {error}</div>}

                        <button type="submit" disabled={isLoading} className={`w-full py-3.5 rounded-xl font-bold text-white shadow-lg transition-all active:scale-[0.98] flex items-center justify-center gap-2 ${isLoading ? 'bg-slate-400 cursor-not-allowed' : role === 'admin' ? 'bg-gradient-to-r from-purple-600 to-fuchsia-600 shadow-purple-200 hover:shadow-purple-300' : 'bg-gradient-to-r from-indigo-600 to-blue-600 shadow-indigo-200 hover:shadow-indigo-300'}`}>
                            {isLoading ? <RefreshCw className="animate-spin" size={20} /> : <>Увійти <ArrowRight size={20} /></>}
                        </button>
                    </form>
                </div>
            </div>
        </div>
    );
};

export default AuthModal;