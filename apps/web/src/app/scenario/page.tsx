'use client';

import { PlayCircle } from 'lucide-react';
import { useState } from 'react';
import { AiRuntimeNotice, AiSafetyBadge, ErrorState, LoadingState, MetricCard, Notice, Section, useAuth } from '../../components/ui';
import { useApiData } from '../../components/useApiData';
import { fetchApi } from '../../lib/api';

interface ScenarioHistory {
  history: Array<Record<string, unknown>>;
  syntheticDataNotice: string;
}

interface ScenarioResult {
  id: number;
  parameters: Record<string, number | string>;
  results: Record<string, unknown>;
  syntheticDataNotice: string;
}

interface ScenarioExplanation {
  answer: string;
  provider: string;
  model: string;
  syntheticDataNotice: string;
}

const defaults = {
  specialtyRecruitmentIncreasePct: 25,
  trainingCapacityIncreasePct: 20,
  recruitmentBudgetIncreasePct: 15,
  retentionProgramReachPct: 25,
  mobilityProgramReachPct: 10,
  priorityShiftPct: 20
};

const specialtyOptions = [
  'Kybernetická ochrana',
  'Letečtí technici',
  'Spojovací systémy',
  'EOD pyrotechnici',
  'CBRN specialisté',
  'Bojoví zdravotníci',
  'Zpravodajská analýza',
  'Logistika munice a materiálu'
];

export default function ScenarioPage() {
  const { data, error, loading } = useApiData<ScenarioHistory>('/analytics/scenario');
  const [form, setForm] = useState(defaults);
  const [targetSpecialty, setTargetSpecialty] = useState(specialtyOptions[0]);
  const [result, setResult] = useState<ScenarioResult | null>(null);
  const [explanation, setExplanation] = useState<ScenarioExplanation | null>(null);
  const [running, setRunning] = useState(false);
  const [runError, setRunError] = useState<string | null>(null);
  const { canUseAi } = useAuth();

  async function runScenario() {
    setRunning(true);
    setRunError(null);
    try {
      const response = await fetchApi<ScenarioResult>('/analytics/scenario', {
        method: 'POST',
        body: JSON.stringify({ ...form, targetSpecialty })
      });
      setResult(response);
      const aiExplanation = await fetchApi<ScenarioExplanation>('/ai/scenario-explanation', {
        method: 'POST',
        body: JSON.stringify({
          scenario: response,
          question: `Vysvětli dopad scénáře pro odbornost ${targetSpecialty}.`,
          syntheticData: true,
          demoMode: true,
          demoSession: 'scenario-ui'
        })
      });
      setExplanation(aiExplanation);
    } catch (requestError) {
      setRunError(requestError instanceof Error ? requestError.message : 'Neznámá chyba');
    } finally {
      setRunning(false);
    }
  }

  if (loading) return <LoadingState />;
  if (error) return <ErrorState message={error.message} />;
  if (!data) return null;

  return (
    <>
      <Notice>{result?.syntheticDataNotice ?? data.syntheticDataNotice}</Notice>
      <AiRuntimeNotice />
      <AiSafetyBadge useCase="Scénář" />
      <Section
        title="Scénářové modelování"
        actions={
          <button onClick={runScenario} disabled={running || !canUseAi}>
            <PlayCircle size={17} aria-hidden />
            Spustit scénář
          </button>
        }
      >
        <div className="form-grid">
          <div className="field">
            <label htmlFor="targetSpecialty">Cílená odbornost</label>
            <select
              id="targetSpecialty"
              onChange={(event) => setTargetSpecialty(event.target.value)}
              value={targetSpecialty}
            >
              {specialtyOptions.map((specialty) => (
                <option key={specialty} value={specialty}>
                  {specialty}
                </option>
              ))}
            </select>
          </div>
          {Object.entries(form).map(([key, value]) => (
            <div className="field" key={key}>
              <label htmlFor={key}>{labelFor(key)}: {value} %</label>
              <input
                id={key}
                max="100"
                min="0"
                onChange={(event) => setForm((current) => ({ ...current, [key]: Number(event.target.value) }))}
                type="range"
                value={value}
              />
            </div>
          ))}
        </div>
        {runError ? <p className="state error">{runError}</p> : null}
        {!canUseAi ? <p className="state">Role VIEWER má scénáře pouze pro čtení historie, bez spouštění nových simulací.</p> : null}
      </Section>
      {result ? (
        <div className="metric-grid">
          <MetricCard label="Projektovaná míra neobsazenosti" value={String(result.results.projectedVacancyRate)} tone="amber" />
          <MetricCard label="Očekávaně obsazená místa" value={String(result.results.expectedFilledPositions)} tone="green" />
          <MetricCard label="Projektovaná high-risk skupina" value={String(result.results.projectedHighRiskEmployees)} tone="red" />
          <MetricCard label="Snížení high-risk" value={String(result.results.highRiskEmployeesReducedBy)} tone="blue" />
          <MetricCard label="Capability risk" value={String(result.results.projectedCapabilityRisk)} detail={`snížení ${String(result.results.capabilityRiskReductionPct)} %`} tone="red" />
          <MetricCard label="Cílená odbornost" value={String(result.results.targetSpecialty)} detail="syntetický what-if parametr" tone="amber" />
        </div>
      ) : null}
      {result && Array.isArray(result.results.sideEffects) ? (
        <Section title="Rizika a vedlejší efekty">
          <ul className="list">
            {result.results.sideEffects.map((item) => (
              <li key={String(item)}>{String(item)}</li>
            ))}
          </ul>
        </Section>
      ) : null}
      {explanation ? (
        <Section title="AI interpretace scénáře">
          <p className="badge low">{explanation.provider} / {explanation.model}</p>
          <AiSafetyBadge useCase="Scénář" />
          <div className="response-box">{explanation.answer}</div>
        </Section>
      ) : null}
      <Section title="Poslední scénáře">
        <ul className="list">
          {data.history.map((item) => (
            <li key={String(item.id)}>
              <strong>{String(item.name)}</strong>
              <br />
              <small>{JSON.stringify(item.parameters)} → {JSON.stringify(item.results)}</small>
            </li>
          ))}
        </ul>
      </Section>
    </>
  );
}

function labelFor(key: string): string {
  switch (key) {
    case 'specialtyRecruitmentIncreasePct':
      return 'Zvýšení náboru podle odbornosti';
    case 'trainingCapacityIncreasePct':
      return 'Navýšení kapacity vzdělávání';
    case 'recruitmentBudgetIncreasePct':
      return 'Navýšení náborového rozpočtu';
    case 'retentionProgramReachPct':
      return 'Dosah retenčního programu';
    case 'mobilityProgramReachPct':
      return 'Dosah interní mobility';
    case 'priorityShiftPct':
      return 'Změna priority obsazování';
    default:
      return key;
  }
}
