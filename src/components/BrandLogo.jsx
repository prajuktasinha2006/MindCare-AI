import React from 'react';
import { BookOpen } from 'lucide-react';

export default function BrandLogo({ compact = false }) {
  return (
    <span className="brand-logo">
      <span className="brand-mark" aria-hidden="true">
        <BookOpen size={17} strokeWidth={2} />
      </span>
      <span className="brand-text">
        MindCare <span className="brand-accent">AI</span>
        {!compact && <span className="brand-sub">Private Wellness Notebook</span>}
      </span>
    </span>
  );
}
