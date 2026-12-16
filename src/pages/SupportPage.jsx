import React, { useState } from 'react';
import {
  PhoneCall,
  Copy,
  Check,
  ExternalLink,
  LifeBuoy,
  ShieldAlert,
  Stethoscope,
  CheckSquare,
  Square,
  RotateCcw,
} from 'lucide-react';
import Navbar from '../components/Navbar';
import AppLayout from '../components/AppLayout';
import { useApp } from '../context/AppContext';
import { GROUNDING_STEPS } from '../data/wellnessData';

function SupportContent() {
  const { showToast, helplines } = useApp();
  const [checkedSteps, setCheckedSteps] = useState([]);
  const [copiedKey, setCopiedKey] = useState(null);

  const primaryHelplines = helplines?.primaryIndia || [];
  const additionalHelplines = helplines?.additional || [];

  const toggleStep = (count) => {
    setCheckedSteps((prev) =>
      prev.includes(count) ? prev.filter((c) => c !== count) : [...prev, count]
    );
  };

  const handleCopy = async (value, label, keyId) => {
    let copied = false;
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(value);
        copied = true;
      }
    } catch {
      copied = false;
    }

    if (!copied) {
      try {
        const ta = document.createElement('textarea');
        ta.value = value;
        ta.setAttribute('readonly', '');
        ta.style.position = 'fixed';
        ta.style.opacity = '0';
        document.body.appendChild(ta);
        ta.select();
        copied = document.execCommand('copy');
        document.body.removeChild(ta);
      } catch {
        copied = false;
      }
    }

    setCopiedKey(keyId);
    setTimeout(() => setCopiedKey(null), 2000);
    showToast(copied ? `Copied ${label}: ${value}` : `Helpline number: ${value}`);
  };

  return (
    <>
      <div className="page-header">
        <div>
          <span className="badge badge-crisis" style={{ marginBottom: 8 }}>
            <LifeBuoy size={13} /> 24/7 Human Support &amp; Safety
          </span>
          <h1 className="page-title">Professional Help &amp; Crisis Support</h1>
          <p className="page-subtitle">
            If things feel overwhelming or unsafe, reaching out to a trained person is a strong
            first step. You are not alone.
          </p>
        </div>
      </div>

      {/* Urgent Crisis Banner */}
      <div className="notice-banner notice-crisis" style={{ marginBottom: 24 }}>
        <ShieldAlert size={20} style={{ flexShrink: 0, marginTop: 2 }} />
        <div>
          <strong>Immediate Danger or Crisis:</strong> If you or someone near you is in immediate
          physical danger, please call India&apos;s emergency helpline <strong>112</strong> (or
          your local emergency number such as 911 or 999) or go to the nearest hospital emergency
          room. MindCare AI does not diagnose or treat medical conditions.
        </div>
      </div>

      {/* Primary India Helplines */}
      <h2 style={{ fontSize: '1.35rem', marginBottom: 14 }}>
        India 24/7 Mental Health Helplines (Primary)
      </h2>
      <div className="grid-2" style={{ marginBottom: 30 }}>
        {primaryHelplines.map((line) => (
          <div
            key={line.id}
            className="card"
            style={{
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
              gap: 14,
              borderColor: 'var(--crisis)',
              backgroundColor: 'var(--crisis-wash)',
            }}
          >
            <div>
              <span className="badge badge-crisis" style={{ marginBottom: 8, backgroundColor: 'var(--bg-surface)' }}>
                {line.region}
              </span>
              <h3 style={{ fontSize: '1.25rem', marginBottom: 6 }}>{line.name}</h3>
              <div
                style={{
                  fontSize: '1.2rem',
                  fontWeight: 700,
                  color: 'var(--crisis)',
                  marginBottom: 6,
                }}
              >
                {line.contact}
              </div>
              <p style={{ fontSize: '0.9rem', color: 'var(--ink-primary)' }}>{line.type}</p>
            </div>

            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
              {line.numbers.map((num) => {
                const keyId = `${line.id}-${num.value}`;
                const isCopied = copiedKey === keyId;
                return (
                  <React.Fragment key={num.value}>
                    <a href={`tel:${num.tel}`} className="btn btn-crisis btn-sm">
                      <PhoneCall size={14} />
                      Call {num.label}
                    </a>
                    <button
                      type="button"
                      className="btn btn-outline btn-sm"
                      onClick={() => handleCopy(num.value, line.name, keyId)}
                    >
                      {isCopied ? <Check size={14} /> : <Copy size={14} />}
                      {isCopied ? 'Copied!' : `Copy ${num.label}`}
                    </button>
                  </React.Fragment>
                );
              })}

              {line.url && (
                <a
                  href={line.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn btn-outline btn-sm"
                >
                  Website
                  <ExternalLink size={14} />
                </a>
              )}
            </div>
          </div>
        ))}
      </div>

      {/* Additional & International Helplines */}
      <h2 style={{ fontSize: '1.28rem', marginBottom: 14 }}>
        Additional &amp; International Crisis Support
      </h2>
      <div className="grid-2" style={{ marginBottom: 30 }}>
        {additionalHelplines.map((line) => {
          const copyText = line.copyValue || line.tel || line.contact;
          const isCopied = copiedKey === line.id;
          return (
            <div
              key={line.id}
              className="card card-hover"
              style={{
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                gap: 14,
              }}
            >
              <div>
                <span className="badge badge-neutral" style={{ marginBottom: 8 }}>
                  {line.region}
                </span>
                <h3 style={{ fontSize: '1.15rem', marginBottom: 4 }}>{line.name}</h3>
                <div
                  style={{
                    fontSize: '1.1rem',
                    fontWeight: 700,
                    color: 'var(--sage)',
                    marginBottom: 6,
                  }}
                >
                  {line.contact}
                </div>
                <p style={{ fontSize: '0.88rem', color: 'var(--ink-muted)' }}>{line.type}</p>
              </div>

              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                {line.tel && (
                  <a href={`tel:${line.tel}`} className="btn btn-primary btn-sm">
                    <PhoneCall size={14} />
                    Call Now
                  </a>
                )}
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={() => handleCopy(copyText, line.name, line.id)}
                >
                  {isCopied ? <Check size={14} /> : <Copy size={14} />}
                  {isCopied ? 'Copied!' : 'Copy Number'}
                </button>
                {line.url && (
                  <a
                    href={line.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn btn-outline btn-sm"
                  >
                    Visit Directory / Website
                    <ExternalLink size={14} />
                  </a>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Interactive 5-4-3-2-1 Grounding + Professional Guidance */}
      <div className="grid-2" style={{ alignItems: 'start' }}>
        <div id="grounding" className="card card-wash">
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              marginBottom: 10,
            }}
          >
            <h2 style={{ fontSize: '1.22rem' }}>5-4-3-2-1 Grounding</h2>
            <button
              type="button"
              className="btn btn-outline btn-sm"
              onClick={() => setCheckedSteps([])}
            >
              <RotateCcw size={14} />
              Reset
            </button>
          </div>
          <p style={{ fontSize: '0.88rem', color: 'var(--ink-muted)', marginBottom: 14 }}>
            Tap each step slowly as you notice your surroundings right now:
          </p>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {GROUNDING_STEPS.map((step) => {
              const checked = checkedSteps.includes(step.count);
              return (
                <button
                  key={step.count}
                  type="button"
                  onClick={() => toggleStep(step.count)}
                  style={{
                    display: 'flex',
                    alignItems: 'flex-start',
                    gap: 12,
                    textAlign: 'left',
                    padding: 12,
                    borderRadius: 'var(--radius-md)',
                    border: checked
                      ? '2px solid var(--sage)'
                      : '1px solid var(--border-hairline)',
                    backgroundColor: 'var(--bg-surface)',
                    cursor: 'pointer',
                  }}
                >
                  {checked ? (
                    <CheckSquare
                      size={18}
                      color="var(--sage)"
                      style={{ flexShrink: 0, marginTop: 2 }}
                    />
                  ) : (
                    <Square size={18} color="var(--ink-muted)" style={{ flexShrink: 0, marginTop: 2 }} />
                  )}
                  <div>
                    <div
                      style={{
                        fontWeight: 700,
                        fontSize: '0.92rem',
                        color: 'var(--ink-primary)',
                      }}
                    >
                      {step.count}: {step.sense}
                    </div>
                    <div style={{ fontSize: '0.84rem', color: 'var(--ink-muted)' }}>
                      {step.prompt}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        <div className="card">
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 10 }}>
            <Stethoscope size={20} color="var(--sage)" />
            <h2 style={{ fontSize: '1.22rem' }}>Connecting With a Professional</h2>
          </div>
          <p style={{ fontSize: '0.92rem', color: 'var(--ink-muted)', marginBottom: 14 }}>
            Consider reaching out to a licensed therapist, counselor, campus counseling center, or
            family doctor if difficult emotions last more than two weeks or affect sleep, study, or
            daily care.
          </p>

          <h3 style={{ fontSize: '1.05rem', marginBottom: 8 }}>Questions to Bring to a First Visit</h3>
          <ul
            style={{
              paddingLeft: 18,
              margin: 0,
              display: 'flex',
              flexDirection: 'column',
              gap: 8,
              color: 'var(--ink-muted)',
              fontSize: '0.89rem',
            }}
          >
            <li>
              &ldquo;Lately I have noticed changes in my sleep, energy, or stress. Can we talk
              through options?&rdquo;
            </li>
            <li>
              &ldquo;What gentle coping strategies or therapy approaches fit what I am
              experiencing?&rdquo;
            </li>
            <li>&ldquo;Are sliding-scale, student, or telehealth appointments available?&rdquo;</li>
          </ul>
        </div>
      </div>
    </>
  );
}

export default function SupportPage() {
  const { user } = useApp();

  if (user) {
    return (
      <AppLayout>
        <SupportContent />
      </AppLayout>
    );
  }

  return (
    <div>
      <Navbar />
      <main className="container" style={{ paddingTop: 32, paddingBottom: 56 }}>
        <SupportContent />
      </main>
    </div>
  );
}
