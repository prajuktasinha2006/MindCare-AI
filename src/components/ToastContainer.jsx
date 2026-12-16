import React from 'react';
import { Check } from 'lucide-react';
import { useApp } from '../context/AppContext';

export default function ToastContainer() {
  const { toasts } = useApp();
  if (!toasts.length) return null;

  return (
    <div className="toast-container" aria-live="polite">
      {toasts.map((toast) => (
        <div key={toast.id} className="toast">
          <Check size={16} color="var(--sage)" />
          <span>{toast.message}</span>
        </div>
      ))}
    </div>
  );
}
