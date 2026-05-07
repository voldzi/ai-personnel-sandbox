'use client';

import { BarList, DataTable, ErrorState, LoadingState, MetricCard, Notice, Section } from '../../components/ui';
import { useApiData } from '../../components/useApiData';

interface VacancyData {
  summary: Record<string, number>;
  byRegion: Array<Record<string, string | number>>;
  bySpecialty: Array<Record<string, string | number>>;
  rootCauses: Array<Record<string, string | number>>;
  topCriticalVacancies: Array<Record<string, unknown>>;
  syntheticDataNotice: string;
}

export default function VacancyPage() {
  const { data, error, loading } = useApiData<VacancyData>('/analytics/vacancy');

  if (loading) return <LoadingState />;
  if (error) return <ErrorState message={error.message} />;
  if (!data) return null;

  return (
    <>
      <Notice>{data.syntheticDataNotice}</Notice>
      <div className="metric-grid">
        <MetricCard label="Neobsazená místa" value={data.summary.vacantPositions} tone="amber" />
        <MetricCard label="Průměrná kritičnost" value={data.summary.avgCriticalityScore} tone="red" />
        <MetricCard label="Průměr dní neobsazeno" value={data.summary.avgDaysVacant} tone="blue" />
        <MetricCard label="Efektivita náboru" value={data.summary.avgRecruitmentEffectiveness} tone="green" />
      </div>
      <div className="dashboard-grid">
        <Section title="Kořenové příčiny neobsazenosti">
          <BarList items={data.rootCauses} labelKey="cause" valueKey="count" />
        </Section>
        <Section title="Odbornosti s nejvyšší kritičností">
          <BarList items={data.bySpecialty} labelKey="specialty" valueKey="avgCriticality" max={1} />
        </Section>
      </div>
      <Section title="Top kritická neobsazená místa">
        <DataTable
          rows={data.topCriticalVacancies}
          columns={[
            { key: 'code', label: 'Místo' },
            { key: 'region', label: 'Region' },
            { key: 'specialty', label: 'Odbornost' },
            { key: 'criticalityScore', label: 'Skóre' },
            { key: 'daysVacant', label: 'Dní' },
            {
              key: 'rootCauses',
              label: 'Příčiny',
              render: (row) => (Array.isArray(row.rootCauses) ? row.rootCauses.join(', ') : '')
            }
          ]}
        />
      </Section>
    </>
  );
}
