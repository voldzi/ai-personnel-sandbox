'use client';

import { BarList, DataTable, ErrorState, LoadingState, Notice, Section } from '../../components/ui';
import { useApiData } from '../../components/useApiData';

interface CareerData {
  topSkillGaps: Array<Record<string, string | number>>;
  stagnation: Array<Record<string, string | number>>;
  recommendedCourses: Array<Record<string, unknown>>;
  recommendations: Array<Record<string, string | number>>;
  syntheticDataNotice: string;
}

export default function CareerPage() {
  const { data, error, loading } = useApiData<CareerData>('/analytics/career');

  if (loading) return <LoadingState />;
  if (error) return <ErrorState message={error.message} />;
  if (!data) return null;

  return (
    <>
      <Notice>{data.syntheticDataNotice}</Notice>
      <div className="dashboard-grid">
        <Section title="Největší vzdělávací mezery">
          <BarList items={data.topSkillGaps} labelKey="specialty" valueKey="avgTrainingGap" max={1} />
        </Section>
        <Section title="Kariérní stagnace podle odbornosti">
          <BarList items={data.stagnation} labelKey="specialty" valueKey="stagnatingEmployees" />
        </Section>
      </div>
      <Section title="Doporučené kariérní a vzdělávací kroky">
        <ul className="list">
          {data.recommendations.map((item) => (
            <li key={String(item.specialty)}>
              <strong>{item.specialty}</strong>
              <br />
              {item.recommendation}
              <br />
              <small>Priorita {item.priorityScore}: {item.expectedEffect}</small>
            </li>
          ))}
        </ul>
      </Section>
      <Section title="Kurzový backlog pro demo">
        <DataTable
          rows={data.recommendedCourses}
          columns={[
            { key: 'code', label: 'Kurz' },
            { key: 'title', label: 'Název' },
            { key: 'specialty', label: 'Odbornost' },
            { key: 'level', label: 'Level' },
            { key: 'durationHours', label: 'Hodiny' },
            { key: 'gapScore', label: 'Gap' },
            { key: 'capacityPressure', label: 'Tlak kapacity' }
          ]}
        />
      </Section>
    </>
  );
}
