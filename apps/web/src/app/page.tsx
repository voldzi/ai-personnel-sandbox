'use client';

import { BarList, ErrorState, LoadingState, MetricCard, Notice, Section } from '../components/ui';
import { useApiData } from '../components/useApiData';

interface OverviewData {
  employeeCount: number;
  positionCount: number;
  vacantPositions: number;
  vacancyRate: number;
  unitCount: number;
  courseCount: number;
  avgAttritionRisk12m: number;
  avgAttritionRisk24m: number;
  criticalVacancyCount: number;
  avgTrainingGapScore: number;
  regionSummary: Array<Record<string, string | number>>;
  specialtySummary: Array<Record<string, string | number>>;
  syntheticDataNotice: string;
}

export default function OverviewPage() {
  const { data, error, loading } = useApiData<OverviewData>('/analytics/overview');

  if (loading) return <LoadingState />;
  if (error) return <ErrorState message={error.message} />;
  if (!data) return null;

  return (
    <>
      <Notice>{data.syntheticDataNotice}</Notice>
      <div className="metric-grid">
        <MetricCard label="Syntetické osoby" value={data.employeeCount.toLocaleString('cs-CZ')} detail="Deterministicky generované profily" tone="green" />
        <MetricCard label="Služební místa" value={data.positionCount.toLocaleString('cs-CZ')} detail={`${data.unitCount} syntetických útvarů`} tone="blue" />
        <MetricCard label="Neobsazená místa" value={data.vacantPositions.toLocaleString('cs-CZ')} detail={`Míra neobsazenosti ${Math.round(data.vacancyRate * 100)} %`} tone="amber" />
        <MetricCard label="Kritická místa" value={data.criticalVacancyCount.toLocaleString('cs-CZ')} detail="vacancyCriticalityScore ≥ 0,70" tone="red" />
        <MetricCard label="Riziko 12 m" value={data.avgAttritionRisk12m} detail="Průměr attritionRisk12m" tone="amber" />
        <MetricCard label="Riziko 24 m" value={data.avgAttritionRisk24m} detail="Průměr attritionRisk24m" tone="red" />
        <MetricCard label="Training gap" value={data.avgTrainingGapScore} detail="Průměr u neobsazených míst" tone="blue" />
        <MetricCard label="Kurzů" value={data.courseCount} detail="Syntetický katalog vzdělávání" tone="green" />
      </div>
      <div className="dashboard-grid">
        <Section title="Neobsazenost podle regionu">
          <BarList items={data.regionSummary} labelKey="region" valueKey="vacant" />
        </Section>
        <Section title="Top odbornosti podle neobsazenosti">
          <BarList items={data.specialtySummary} labelKey="specialty" valueKey="vacant" />
        </Section>
      </div>
    </>
  );
}
