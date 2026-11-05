import React, { useState, useEffect, useRef } from 'react';
import { api } from '../lib/api';
import { FieldSuggestResponse } from '@gcanvas/shared';

interface FieldProps {
  projectId: string;
  modulo: string;
  campo: string;
  label: string;
  hint?: string;
  placeholder?: string;
  rows?: number;
  color?: string; // ex: 'var(--ac)' ou '#00FFB2'
  value: string;
  onChange: (value: string) => void;
  allFieldsData?: Record<string, any>;
  onSaved?: () => void;
}

export const Field: React.FC<FieldProps> = ({
  projectId,
  modulo,
  campo,
  label,
  hint,
  placeholder,
  rows = 3,
  color = 'var(--ac)',
  value,
  onChange,
  allFieldsData = {},
  onSaved,
}) => {
  const [suggestion, setSuggestion] = useState<FieldSuggestResponse | null>(null);
  const [loadingAi, setLoadingAi] = useState(false);
  const [aiError, setAiError] = useState<string | null>(null);
  const [savingStatus, setSavingStatus] = useState<'idle' | 'saving' | 'saved'>('idle');

  const debounceTimerRef = useRef<NodeJS.Timeout | null>(null);

  // Debounced Autosave (800ms)
  const handleTextChange = (e: React.ChangeEvent<HTMLTextAreaElement | HTMLInputElement>) => {
    const newValue = e.target.value;
    onChange(newValue);
    setSavingStatus('saving');

    if (debounceTimerRef.current) {
      clearTimeout(debounceTimerRef.current);
    }

    debounceTimerRef.current = setTimeout(async () => {
      try {
        const payloadCampos = {
          ...allFieldsData,
          [campo]: newValue,
        };

        await api.put(`/projects/${projectId}/modules/${modulo}`, {
          campos: payloadCampos,
        });

        setSavingStatus('saved');
        if (onSaved) onSaved();

        setTimeout(() => {
          setSavingStatus('idle');
        }, 2000);
      } catch (err) {
        setSavingStatus('idle');
      }
    }, 800);
  };

  useEffect(() => {
    return () => {
      if (debounceTimerRef.current) clearTimeout(debounceTimerRef.current);
    };
  }, []);

  // Solicitar crítica socrática ◈ IA
  const handleRequestAi = async () => {
    if (loadingAi) return;
    setLoadingAi(true);
    setAiError(null);

    try {
      const response = await api.post<FieldSuggestResponse>(
        `/projects/${projectId}/modules/${modulo}/suggest`,
        {
          campo,
          label,
          valor_atual: value,
        }
      );

      setSuggestion(response.data);
    } catch (err: any) {
      if (err.response?.status === 429) {
        setAiError(
          err.response?.data?.error?.message ||
            'Limite de sugestões por campo atingido para o seu plano.'
        );
      } else {
        setAiError('Erro ao consultar a IA. Tente novamente em instantes.');
      }
    } finally {
      setLoadingAi(false);
    }
  };

  return (
    <div className="field-container" style={{ marginBottom: 20 }}>
      <div
        className="field-header"
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: 6,
        }}
      >
        <label
          htmlFor={`field-${campo}`}
          className="form-label"
          style={{ margin: 0, color: '#e2e8f0', fontWeight: 600 }}
        >
          {label}
        </label>

        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          {savingStatus === 'saving' && (
            <span style={{ fontSize: 9, color: 'var(--text-muted)' }}>Salvando...</span>
          )}
          {savingStatus === 'saved' && (
            <span style={{ fontSize: 9, color: 'var(--ac)' }}>✓ Salvo</span>
          )}

          <button
            type="button"
            onClick={handleRequestAi}
            disabled={loadingAi}
            className="ai-suggest-btn"
            style={{
              fontSize: 10,
              padding: '3px 8px',
              borderRadius: 4,
              borderColor: color,
              color: color,
              background: 'rgba(0, 0, 0, 0.4)',
              display: 'flex',
              alignItems: 'center',
              gap: 4,
              cursor: loadingAi ? 'wait' : 'pointer',
              transition: 'all 0.2s ease',
            }}
          >
            {loadingAi ? '◈ Consultando IA...' : '◈ IA'}
          </button>
        </div>
      </div>

      {hint && (
        <div style={{ fontSize: 10, color: 'var(--text-muted)', marginBottom: 6 }}>
          {hint}
        </div>
      )}

      {rows === 1 ? (
        <input
          id={`field-${campo}`}
          type="text"
          value={value}
          onChange={handleTextChange}
          placeholder={placeholder}
        />
      ) : (
        <textarea
          id={`field-${campo}`}
          rows={rows}
          value={value}
          onChange={handleTextChange}
          placeholder={placeholder}
          style={{ width: '100%', resize: 'vertical' }}
        />
      )}

      {/* Erro de Limite ou Chamada IA */}
      {aiError && (
        <div
          style={{
            marginTop: 8,
            padding: '8px 12px',
            borderRadius: 6,
            backgroundColor: 'rgba(255, 77, 109, 0.1)',
            border: '1px solid var(--ac2)',
            color: 'var(--ac2)',
            fontSize: 11,
          }}
        >
          🚨 {aiError}
        </div>
      )}

      {/* Bloco de Sugestão Socrática ◈ IA */}
      {suggestion && (
        <div
          className="suggestion-box"
          style={{
            marginTop: 10,
            padding: 12,
            borderRadius: 6,
            backgroundColor: 'rgba(10, 12, 16, 0.95)',
            borderLeft: `3px solid ${color}`,
            borderTop: '1px solid var(--bo)',
            borderRight: '1px solid var(--bo)',
            borderBottom: '1px solid var(--bo)',
            position: 'relative',
          }}
        >
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              marginBottom: 6,
            }}
          >
            <span
              style={{
                fontSize: 10,
                color,
                fontWeight: 700,
                letterSpacing: 0.5,
              }}
            >
              ◈ CRÍTICA SOCRÁTICA DA IA
            </span>

            <span
              className="badge"
              style={{
                borderColor: color,
                color,
                background: 'rgba(0,0,0,0.3)',
                fontSize: 9,
              }}
            >
              {suggestion.framework}
            </span>
          </div>

          <p style={{ fontSize: 11, color: '#e2e8f0', lineHeight: 1.5, margin: 0 }}>
            {suggestion.sugestao}
          </p>

          <button
            type="button"
            onClick={() => setSuggestion(null)}
            style={{
              position: 'absolute',
              top: 6,
              right: 6,
              border: 'none',
              background: 'transparent',
              color: 'var(--text-muted)',
              cursor: 'pointer',
              fontSize: 12,
              padding: 2,
            }}
          >
            ✕
          </button>
        </div>
      )}
    </div>
  );
};
