'use client';

import { Bot, Send } from 'lucide-react';
import { useState } from 'react';
import { AiRuntimeNotice, AiSafetyBadge, Notice, Section, useAuth } from '../../components/ui';
import { fetchApi } from '../../lib/api';

interface AssistantResponse {
  answer: string;
  provider: string;
  model: string;
  usedData: string;
  syntheticDataNotice: string;
  useCase: string;
}

const useCases = [
  { value: 'analytical-question', label: 'Přirozený jazyk nad analytikou' },
  { value: 'vacancy-drivers', label: 'Analýza příčin' },
  { value: 'attrition-risk', label: 'Fluktuace' },
  { value: 'personnel-actions', label: 'Kariérní doporučení / opatření' },
  { value: 'management-briefing', label: 'Briefing' }
] as const;

const quickPrompts = [
  { prompt: 'Kde hrozí největší personální riziko?', useCase: 'analytical-question' },
  { prompt: 'Proč je problém u odbornosti Kybernetická ochrana?', useCase: 'vacancy-drivers' },
  { prompt: 'Jaký je dopad na schopnosti útvarů?', useCase: 'analytical-question' },
  { prompt: 'Jaká opatření mají největší efekt?', useCase: 'personnel-actions' },
  { prompt: 'Co se stane, když navýšíme nábor nebo kurzy?', useCase: 'analytical-question' },
  { prompt: 'Vygeneruj briefing pro velení.', useCase: 'management-briefing' }
];

export default function AssistantPage() {
  const [question, setQuestion] = useState('Které regiony a odbornosti by měl management řešit jako první?');
  const [useCase, setUseCase] = useState<(typeof useCases)[number]['value']>('analytical-question');
  const [response, setResponse] = useState<AssistantResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { canUseAi } = useAuth();

  async function ask() {
    setLoading(true);
    setError(null);
    try {
      const result = await fetchApi<AssistantResponse>('/ai/ask', {
        method: 'POST',
        body: JSON.stringify({ question, useCase, syntheticData: true, demoMode: true })
      });
      setResponse(result);
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : 'Neznámá chyba');
    } finally {
      setLoading(false);
    }
  }

  return (
    <>
      <Notice>
        AI asistent pracuje jen s agregovanou analytikou ze sandboxu. Výstup není automatizované rozhodnutí a vždy musí uvést syntetický původ dat.
      </Notice>
      <AiRuntimeNotice />
      <AiSafetyBadge useCase={useCases.find((item) => item.value === useCase)?.label} />
      <Section
        title="Dotaz pro AI asistenta"
        actions={
          <button onClick={ask} disabled={loading || !question.trim() || !canUseAi}>
            <Send size={17} aria-hidden />
            Odeslat
          </button>
        }
      >
        <div className="quick-prompts">
          {quickPrompts.map((item) => (
            <button className="secondary" key={item.prompt} onClick={() => { setQuestion(item.prompt); setUseCase(item.useCase as typeof useCase); }} type="button">
              {item.prompt}
            </button>
          ))}
        </div>
        <div className="field">
          <label htmlFor="useCase">Typ AI use-casu</label>
          <select id="useCase" onChange={(event) => setUseCase(event.target.value as typeof useCase)} value={useCase}>
            {useCases.map((item) => (
              <option key={item.value} value={item.value}>{item.label}</option>
            ))}
          </select>
        </div>
        <div className="field">
          <label htmlFor="question">Manažerský dotaz</label>
          <textarea id="question" value={question} onChange={(event) => setQuestion(event.target.value)} />
        </div>
        {error ? <p className="state error">{error}</p> : null}
        {!canUseAi ? <p className="state">Role VIEWER má AI asistenta pouze pro čtení obrazovek, bez spouštění dotazů.</p> : null}
      </Section>
      <Section title="Odpověď">
        {response ? (
          <>
            <p className="badge low">
              <Bot size={14} aria-hidden /> Provider: {response.provider} / {response.model} | Use-case: {response.useCase}
            </p>
            <AiSafetyBadge useCase={response.useCase} />
            <div className="response-box">{response.answer}</div>
            <p><small>{response.usedData}</small></p>
          </>
        ) : (
          <div className="state">Zatím není vygenerovaná odpověď.</div>
        )}
      </Section>
    </>
  );
}
