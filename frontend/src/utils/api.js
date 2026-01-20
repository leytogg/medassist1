import React from 'react';

export const API_BASE = import.meta.env.VITE_API_BASE || 'http://localhost:5000/api';

export const apiFetch = async (endpoint, method = 'GET', body = null, token = null) => {
  const headers = { 'Content-Type': 'application/json' };
  if (token) headers['Authorization'] = `Bearer ${token}`;

  const config = { method, headers };
  if (body) config.body = JSON.stringify(body);

  const response = await fetch(`${API_BASE}${endpoint}`, config);
  const data = await response.json();

  if (response.status === 401) {
    if (data.error && (data.error.includes('Токен') || data.error.includes('Доступ заборонено'))) {
      localStorage.removeItem('medassist_token');
      localStorage.removeItem('medassist_user');
      window.location.reload();
      throw new Error('Сесія закінчилася');
    }
  }

  if (response.status === 409) throw new Error(data.error || 'Конфлікт даних');
  if (!response.ok) throw new Error(data.error || 'Помилка сервера');

  return data;
};


export default apiFetch;
