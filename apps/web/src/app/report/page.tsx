'use client';

import { FileText } from 'lucide-react';
import { useState } from 'react';
import { AiRuntimeNotice, AiSafetyBadge, Notice, Section, useAuth } from '../../components/ui';
import { fetchApi } from '../../lib/api';

interface ReportData {
  generatedAt: string;
  provider: string;
  syntheticDataNotice: string;
  executiveSummary: string[];
  aiNarrative: string;
  topRisks: string[];
  rootCauses: string[];
  capabilityImpact: string[];
  recommendedActions: string[];
  scenarioVariants: string[];
  expectedImpact: string[];
  limitations: string[];
}

export default function ReportPage() {
  const [report, setReport] = useState<ReportData | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { canUseAi } = useAuth();

  async function generate() {
    setLoading(true);
    setError(null);
    try {
      setReport(await fetchApi<ReportData>('/report/management', { method: 'POST' }));
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : 'Neznámá chyba');
    } finally {
      setLoading(false);
    }
  }

  return (
    <>
      <Notice>{report?.syntheticDataNotice ?? 'Report je generovaný nad agregovanými syntetickými daty a neslouží jako automatizované rozhodnutí.'}</Notice>
      <AiRuntimeNotice />
      <AiSafetyBadge useCase="Briefing / Management report" />
      <Section
        title="Management Report"
        actions={
          <button onClick={generate} disabled={loading || !canUseAi}>
            <FileText size={17} aria-hidden />
            Generovat report
          </button>
        }
      >
        {error ? <p className="state error">{error}</p> : null}
        {!canUseAi ? <p className="state">Role VIEWER může report číst, ale nemůže spouštět nové AI generování.</p> : null}
        {!report ? <div className="state">Spusť generování reportu pro executive summary, rizika, příčiny, doporučení, dopady a limity.</div> : null}
      </Section>
      {report ? (
        <>
          <div className="split">
            <ReportSection title="Executive summary" items={report.executiveSummary} />
            <Section title="AI narrative">
              <p><small>Provider: {report.provider}, generováno {new Date(report.generatedAt).toLocaleString('cs-CZ')}</small></p>
              <div className="report-block">{report.aiNarrative}</div>
            </Section>
          </div>
          <div className="dashboard-grid">
            <ReportSection title="Top risks" items={report.topRisks} />
            <ReportSection title="Capability impact" items={report.capabilityImpact} />
            <ReportSection title="Root causes" items={report.rootCauses} />
            <ReportSection title="Recommended actions" items={report.recommendedActions} />
            <ReportSection title="Scenario variants" items={report.scenarioVariants} />
            <ReportSection title="Expected impact" items={report.expectedImpact} />
          </div>
          <ReportSection title="Limitations" items={report.limitations} />
        </>
      ) : null}
    </>
  );
}

function ReportSection({ title, items }: { title: string; items: string[] }) {
  return (
    <Section title={title}>
      <ul className="list">
        {items.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>
    </Section>
  );
}
