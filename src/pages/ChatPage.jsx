import React, { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Send,
  RotateCcw,
  Sparkles,
  Bot,
  LifeBuoy,
  Info,
  ArrowRight,
} from 'lucide-react';
import AppLayout from '../components/AppLayout';
import { useApp } from '../context/AppContext';
import '../styles/workspace.css';

const QUICK_PROMPTS = [
  'I feel stressed about exams',
  'I am feeling anxious right now',
  'I have trouble sleeping lately',
  'I feel a bit lonely today',
];

export default function ChatPage() {
  const { chatMessages, sendChatMessage, resetChat, showToast } = useApp();
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const bottomRef = useRef(null);
  const navigate = useNavigate();

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [chatMessages, isTyping]);

  const sendMessageText = async (rawText) => {
    const trimmed = rawText.trim();
    if (!trimmed || isTyping) return;

    setInput('');
    setIsTyping(true);
    try {
      await sendChatMessage(trimmed);
    } catch (err) {
      showToast(err.message || 'Could not reach AI companion');
    } finally {
      setIsTyping(false);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    sendMessageText(input);
  };

  return (
    <AppLayout>
      <div className="page-header" style={{ marginBottom: 16 }}>
        <div>
          <span className="badge badge-sage" style={{ marginBottom: 8 }}>
            <Bot size={13} /> FastAPI + Groq AI Companion
          </span>
          <h1 className="page-title">Supportive AI Companion</h1>
          <p className="page-subtitle">
            Talk through stress or sleeplessness with your chat history saved in PostgreSQL.
          </p>
        </div>

        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
          <Link to="/support" className="btn btn-danger-soft btn-sm">
            <LifeBuoy size={15} />
            Human Helplines
          </Link>
          <button type="button" onClick={resetChat} className="btn btn-outline btn-sm">
            <RotateCcw size={15} />
            Reset Chat
          </button>
        </div>
      </div>

      <div className="notice-banner notice-amber" style={{ marginBottom: 16 }}>
        <Info size={18} style={{ flexShrink: 0, marginTop: 2 }} />
        <div>
          <strong>Support Notice:</strong> MindCare AI uses your Groq API key (when configured in{' '}
          <code>backend/.env</code>) or our built-in reflective engine. It cannot replace licensed
          care or diagnose mental health conditions.
        </div>
      </div>

      <div className="card chat-shell">
        <div className="chat-header-bar">
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <span
              style={{
                width: 34,
                height: 34,
                borderRadius: 'var(--radius-sm)',
                backgroundColor: 'var(--sage)',
                color: 'var(--on-accent)',
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <Sparkles size={17} />
            </span>
            <div>
              <div style={{ fontWeight: 700, fontSize: '0.95rem' }}>MindCare Companion</div>
              <div style={{ fontSize: '0.78rem', color: 'var(--ink-muted)' }}>
                Saved to PostgreSQL • Grounding &amp; Reflection
              </div>
            </div>
          </div>

          <span className="badge badge-neutral">Non-Diagnostic</span>
        </div>

        <div className="chat-messages">
          {chatMessages.map((msg) => (
            <div key={msg.id} className={`chat-bubble-wrap ${msg.sender}`}>
              {msg.sender === 'bot' && (
                <span className="chat-demo-tag">
                  <Bot size={12} />{' '}
                  {msg.isDemoLabel
                    ? 'Supportive Companion (Non-Diagnostic)'
                    : 'Groq AI Response (Non-Diagnostic)'}
                </span>
              )}

              <div
                className={`chat-bubble ${msg.sender} ${msg.isCrisisAlert ? 'crisis' : ''}`}
              >
                {msg.text}
              </div>

              {msg.actions?.length > 0 && (
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginTop: 8 }}>
                  {msg.actions.map((act) => (
                    <button
                      key={act.label}
                      type="button"
                      className="btn btn-secondary btn-sm"
                      onClick={() => navigate(act.route)}
                    >
                      {act.label}
                      <ArrowRight size={14} />
                    </button>
                  ))}
                </div>
              )}

              {msg.suggestions?.length > 0 && (
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginTop: 8 }}>
                  {msg.suggestions.map((sug) => (
                    <button
                      key={sug}
                      type="button"
                      className="tag-pill"
                      onClick={() => sendMessageText(sug)}
                    >
                      {sug}
                    </button>
                  ))}
                </div>
              )}
            </div>
          ))}

          {isTyping && (
            <div className="chat-bubble-wrap bot">
              <div className="chat-bubble bot">
                <div className="typing-dots" aria-label="Companion is typing">
                  <span />
                  <span />
                  <span />
                </div>
              </div>
            </div>
          )}

          <div ref={bottomRef} />
        </div>

        <div className="chat-input-bar">
          <div className="tag-row">
            {QUICK_PROMPTS.map((prompt) => (
              <button
                key={prompt}
                type="button"
                className="tag-pill"
                onClick={() => sendMessageText(prompt)}
              >
                {prompt}
              </button>
            ))}
          </div>

          <form className="chat-form" onSubmit={handleSubmit}>
            <input
              type="text"
              className="input"
              placeholder="Write what is on your mind..."
              value={input}
              onChange={(e) => setInput(e.target.value)}
              aria-label="Message MindCare AI"
            />
            <button
              type="submit"
              className="btn btn-primary"
              disabled={!input.trim() || isTyping}
            >
              <Send size={16} />
              Send
            </button>
          </form>
        </div>
      </div>
    </AppLayout>
  );
}
