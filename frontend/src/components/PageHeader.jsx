import React from 'react';
import { XCircle } from 'lucide-react';

const PageHeader = ({ title, subtitle, imageSrc }) => (
    <div className="relative mb-8 group print:hidden overflow-hidden rounded-3xl h-48 md:h-64 shadow-lg">
        <div className="absolute inset-0 bg-slate-900/20 z-10 transition-colors duration-500 group-hover:bg-slate-900/10"></div>
        <img src={imageSrc} alt={title} className="w-full h-full object-cover transform group-hover:scale-105 transition duration-700" />
        <div className="absolute inset-0 bg-gradient-to-t from-slate-900 via-slate-900/40 to-transparent z-20"></div>
        <div className="absolute bottom-6 left-8 z-30 text-white animate-in slide-in-from-bottom-4 duration-700">
            <h1 className="text-3xl md:text-4xl font-bold mb-2 tracking-tight">{title}</h1>
            <p className="text-slate-200 text-lg opacity-90 max-w-xl font-light">{subtitle}</p>
        </div>
    </div>
);

export default PageHeader;