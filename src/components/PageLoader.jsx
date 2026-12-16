import React from 'react';
import { BookOpen } from 'lucide-react';

export default function PageLoader({ message = 'Opening your quiet space...', fullScreen = true }) {
  return (
    <div
      className={fullScreen ? 'page-loader-screen' : 'page-loader-inline'}
      role="status"
      aria-live="polite"
    >
      <div className="page-loader-card">
        <div className="page-loader-spinner" aria-hidden="true">
          <BookOpen size={20} />
        </div>
        <div className="page-loader-title">MindCare AI</div>
        <p className="page-loader-text">{message}</p>
      </div>
    </div>
  );
}
