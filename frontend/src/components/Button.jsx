import React from 'react';

const Button = ({ children, onClick, variant = "primary", className = "", icon: Icon, type="button", disabled=false }) => {
  const baseStyle = "px-5 py-2.5 rounded-xl font-medium flex items-center gap-2 transition-all active:scale-95 duration-200 justify-center disabled:opacity-50 disabled:cursor-not-allowed";
  const variants = {
    primary: "bg-gradient-to-r from-indigo-600 to-violet-600 text-white shadow-md shadow-indigo-200 hover:shadow-lg hover:shadow-indigo-300",
    secondary: "bg-white text-slate-700 border border-slate-200 hover:bg-slate-50 hover:border-slate-300",
    danger: "bg-red-50 text-red-600 border border-red-100 hover:bg-red-100",
    success: "bg-emerald-50 text-emerald-700 border border-emerald-100 hover:bg-emerald-100",
    ghost: "text-slate-500 hover:bg-slate-100 border-transparent"
  };

  return (
    <button type={type} disabled={disabled} onClick={onClick} className={`${baseStyle} ${variants[variant]} ${className}`}>
      {Icon && <Icon size={18} />}
      {children}
    </button>
  );
};

export default Button;