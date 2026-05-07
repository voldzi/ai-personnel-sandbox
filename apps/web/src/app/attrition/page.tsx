'use client';

import { BarList, DataTable, ErrorState, LoadingState, MetricCard, Notice, Section } from '../../components/ui';
import { useApiData } from '../../components/useApiData';

interface AttritionData {
  summary: Record<string, number>;
  riskBands: Array<Record<string, string | number>>;
  byRegion: Array<Record<string, string | number>>;
  bySpecialty: Array<Record<string, string | number>>;
  topFactors: Array<Record<string, string | number>>;
  syntheticSample: Array<Record<string, unknown>>;
  syntheticDataNotice: string;
}

export default function AttritionPage() {
  const { data, error, loading } = useApiData<AttritionData>('/analytics/attrition');

  if (loading) return <LoadingState />;
  if (error) return <ErrorState message={error.message} />;
  if (!data) return null;

  return (
    <>
      <Notice>{data.syntheticDataNotice}</Notice>
      <div className="metric-grid">
        <MetricCard label="Sledované profily" value={data.summary.employees} tone="green" />
        <MetricCard label="High/Critical" value={data.summary.highOrCriticalCount} tone="red" />
        <MetricCard label="Průměr 12 m" value={data.summary.avgRisk12m} tone="amber" />
        <MetricCard label="Průměr 24 m" value={data.summary.avgRisk24m} tone="blue" />
      </div>
      <div className="dashboard-grid">
        <Section title="Riziková pásma">
          <BarList items={data.riskBands} labelKey="band" valueKey="count" />
        </Section>
        <Section title="Nejsilnější faktory scoringu">
          <BarList items={data.topFactors} labelKey="factor" valueKey="score" max={0.25} />
        </Section>
      </div>
      <div className="dashboard-grid">
        <Section title="Regiony podle rizika">
          <BarList items={data.byRegion} labelKey="region" valueKey="highOrCritical" />
        </Section>
        <Section title="Odbornosti podle průměrného rizika">
          <BarList items={data.bySpecialty} labelKey="specialty" valueKey="avgRisk12m" max={1} />
        </Section>
      </div>
      <Section title="Syntetický vzorek vysokých rizik">
        <DataTable
          rows={data.syntheticSample}
          columns={[
            { key: 'syntheticPersonId', label: 'ID' },
            { key: 'region', label: 'Region' },
            { key: 'specialty', label: 'Odbornost' },
            { key: 'rankLevel', label: 'Level' },
            { key: 'risk12m', label: '12 m' },
            { key: 'risk24m', label: '24 m' },
            {
              key: 'riskBand',
              label: 'Pásmo',
              render: (row) => <span className={`badge ${row.riskBand}`}>{String(row.riskBand)}</span>
            }
          ]}
        />
      </Section>
    </>
  );
}
