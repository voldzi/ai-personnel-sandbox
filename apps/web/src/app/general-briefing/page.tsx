'use client';

import { FileText, Sparkles } from 'lucide-react';
import { useState } from 'react';
import { AiRuntimeNotice, AiSafetyBadge, BarList, DataTable, ErrorState, LoadingState, MetricCard, Notice, RiskHeatmap, Section, useAuth } from '../../components/ui';
import { useApiData } from '../../components/useApiData';
import { fetchApi } from '../../lib/api';

interface BriefingData {
  generatedAt: string;
  overview: Record<string, number | string>;
  topPersonnelRisks: string[];
  topCapabilityRisks: Array<Record<string, unknown>>;
  threatenedCapabilities: Array<Record<string, string | number>>;
  riskySpecialties: Array<Record<string, string | number>>;
  riskyRegions: Array<Record<string, string | number>>;
  recommendedMeasures: string[];
  simulatedImpact: Record<string, number | string>;
  syntheticDataNotice: string;
}

interface AiBriefing {
  answer: string;
  provider: string;
  model: string;
}

export default function GeneralBriefingPage() {
  const { data, error, loading } = useApiData<BriefingData>('/analytics/general-briefing');
  const [briefing, setBriefing] = useState<AiBriefing | null>(null);
  const [generating, setGenerating] = useState(false);
  const [generateError, setGenerateError] = useState<string | null>(null);
  const { canUseAi } = useAuth();

  async function generateBriefing() {
    setGenerating(true);
    setGenerateError(null);
    try {
      const result = await fetchApi<AiBriefing>('/ai/briefing', {
        method: 'POST',
        body: JSON.stringify({
          question: 'Vygeneruj briefing pro velení: hlavní personální rizika, dopad na schopnosti a doporučená opatření.',
          demoSession: 'general-briefing-live-demo',
          syntheticData: true,
          demoMode: true
        })
      });
      setBriefing(result);
    } catch (requestError) {
      setGenerateError(requestError instanceof Error ? requestError.message : 'Neznámá chyba');
    } finally {
      setGenerating(false);
    }
  }

  if (loading) return <LoadingState />;
  if (error) return <ErrorState message={error.message} />;
  if (!data) return null;

  return (
    <>
      <Notice>{data.syntheticDataNotice}</Notice>
      <AiRuntimeNotice />
      <AiSafetyBadge useCase="Briefing" />
      <section className="command-strip">
        <div>
          <p className="eyebrow">General Briefing</p>
          <h2>Personální riziko převedené na dopad schopností</h2>
          <p>Agregovaný syntetický obraz pro živou ukázku vedení. Detail je dostupný níže, hlavní obrazovka drží pouze rozhodovací signály.</p>
        </div>
        <div className="command-kpi">
          <span>Kritická místa</span>
          <strong>{data.overview.criticalVacancyCount}</strong>
        </div>
        <div className="command-kpi">
          <span>Neobsazenost</span>
          <strong>{Math.round(Number(data.overview.vacancyRate) * 100)} %</strong>
        </div>
        <div className="command-kpi">
          <span>Dopad scénáře</span>
          <strong>-{data.simulatedImpact.capabilityRiskReductionPct} %</strong>
        </div>
      </section>

      <div className="metric-grid">
        <MetricCard label="Odhad obsazených míst" value={String(data.simulatedImpact.expectedFilledPositions)} detail="po doporučeném balíku opatření" tone="green" />
        <MetricCard label="Snížení high-risk profilů" value={String(data.simulatedImpact.highRiskReduction)} detail="syntetická agregace" tone="blue" />
        <MetricCard label="Top schopnost" value={String(data.threatenedCapabilities[0]?.capability ?? 'N/A')} detail={`risk ${data.threatenedCapabilities[0]?.avgRisk ?? 'N/A'}`} tone="red" />
        <MetricCard label="Top odbornost" value={String(data.riskySpecialties[0]?.specialty ?? 'N/A')} detail={String(data.riskySpecialties[0]?.category ?? '')} tone="amber" />
      </div>

      <div className="dashboard-grid">
        <Section title="Top 5 personálních rizik">
          <ul className="list">
            {data.topPersonnelRisks.map((risk) => (
              <li key={risk}>{risk}</li>
            ))}
          </ul>
        </Section>
        <Section title="Top 5 ohrožených schopností">
          <BarList items={data.threatenedCapabilities.slice(0, 5)} labelKey="capability" valueKey="avgRisk" max={1} />
        </Section>
      </div>

      <div className="dashboard-grid">
        <Section title="Riziková heatmapa odborností">
          <RiskHeatmap items={data.riskySpecialties} labelKey="specialty" valueKey="riskScore" />
        </Section>
        <Section title="Rizikové regiony">
          <RiskHeatmap items={data.riskyRegions} labelKey="region" valueKey="riskScore" />
        </Section>
      </div>

      <Section title="Kritické vazby schopností">
        <DataTable
          rows={data.topCapabilityRisks}
          columns={[
            { key: 'name', label: 'Schopnost' },
            { key: 'unit', label: 'Syntetický útvar' },
            { key: 'region', label: 'Region' },
            { key: 'specialty', label: 'Odbornost' },
            { key: 'riskScore', label: 'Risk' },
            { key: 'readinessScore', label: 'Readiness' },
            { key: 'vacancyCount', label: 'Vacancies' }
          ]}
        />
      </Section>

      <div className="dashboard-grid">
        <Section title="Doporučená opatření">
          <ul className="list">
            {data.recommendedMeasures.map((measure) => (
              <li key={measure}>{measure}</li>
            ))}
          </ul>
        </Section>
        <Section
          title="AI briefing pro velení"
          actions={
            <button onClick={generateBriefing} disabled={generating || !canUseAi}>
              <Sparkles size={17} aria-hidden />
              Vygenerovat briefing
            </button>
          }
        >
          {generateError ? <p className="state error">{generateError}</p> : null}
          {!canUseAi ? <p className="state">Role VIEWER může briefing číst, ale nemůže spouštět AI generování.</p> : null}
          {briefing ? (
            <>
              <p className="badge low">
                <FileText size={14} aria-hidden /> {briefing.provider} / {briefing.model}
              </p>
              <AiSafetyBadge useCase="Briefing" />
              <div className="response-box">{briefing.answer}</div>
            </>
          ) : (
            <div className="state">Briefing zatím nebyl vygenerován.</div>
          )}
        </Section>
      </div>
    </>
  );
}
