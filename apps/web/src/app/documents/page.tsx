'use client';

import { FileSearch, Upload } from 'lucide-react';
import { useState } from 'react';
import { AiRuntimeNotice, AiSafetyBadge, DataTable, ErrorState, LoadingState, Notice, Section, useAuth } from '../../components/ui';
import { useApiData } from '../../components/useApiData';
import { fetchApi } from '../../lib/api';

interface DocumentsData {
  documents: Array<Record<string, unknown>>;
  syntheticDataNotice: string;
}

interface ExtractResponse {
  documentId: number;
  extractedJson: Record<string, unknown>;
  syntheticDataNotice: string;
  aiProvider: string;
  aiModel: string;
}

const defaultDocument = `Syntetický demonstrační dokument. Neobsahuje reálné osoby ani reálné útvary.
Typ dokumentu: požadavek na doplnění osob.
Region: Jihomoravský kraj. Odbornost: Kybernetická ochrana.
Zjištění: nedostatek certifikovaných specialistů a konkurence civilního trhu.
Navržené opatření: navýšit kapacitu kurzů a spustit retenční opatření.`;

export default function DocumentsPage() {
  const { data, error, loading } = useApiData<DocumentsData>('/documents/synthetic');
  const [content, setContent] = useState(defaultDocument);
  const [result, setResult] = useState<ExtractResponse | null>(null);
  const [extracting, setExtracting] = useState(false);
  const [extractError, setExtractError] = useState<string | null>(null);
  const { canUseAi } = useAuth();

  async function extract() {
    setExtracting(true);
    setExtractError(null);
    try {
      const response = await fetchApi<ExtractResponse>('/documents/extract', {
        method: 'POST',
        body: JSON.stringify({
          title: 'Uploaded synthetic briefing note',
          documentType: 'požadavek na doplnění osob',
          content,
          syntheticData: true,
          demoMode: true,
          demoSession: 'synthetic-document-ui'
        })
      });
      setResult(response);
    } catch (requestError) {
      setExtractError(requestError instanceof Error ? requestError.message : 'Neznámá chyba');
    } finally {
      setExtracting(false);
    }
  }

  if (loading) return <LoadingState />;
  if (error) return <ErrorState message={error.message} />;
  if (!data) return null;

  return (
    <>
      <Notice>{data.syntheticDataNotice}</Notice>
      <AiRuntimeNotice />
      <AiSafetyBadge useCase="Vytěžování dokumentu" />
      <div className="dashboard-grid">
        <Section
          title="Synthetic Document Intelligence"
          actions={
            <button onClick={extract} disabled={extracting || !content.trim() || !canUseAi}>
              <Upload size={17} aria-hidden />
              Vytěžit JSON
            </button>
          }
        >
          <div className="field">
            <label htmlFor="document">Syntetický dokument</label>
            <textarea id="document" value={content} onChange={(event) => setContent(event.target.value)} />
          </div>
          {extractError ? <p className="state error">{extractError}</p> : null}
          {!canUseAi ? <p className="state">Role VIEWER může dokumenty číst, ale nemůže spouštět vytěžení.</p> : null}
        </Section>
        <Section title="Strukturovaný výstup">
          {result ? (
            <>
              <p className="badge low">
                <FileSearch size={14} aria-hidden /> Document #{result.documentId} | {result.aiProvider} / {result.aiModel}
              </p>
              <AiSafetyBadge useCase="Vytěžování dokumentu" />
              <div className="response-box">{JSON.stringify(result.extractedJson, null, 2)}</div>
            </>
          ) : (
            <div className="state">Vlož nebo uprav syntetický dokument a spusť vytěžení.</div>
          )}
        </Section>
      </div>
      <Section title="Vygenerované syntetické dokumenty">
        <DataTable
          rows={data.documents}
          columns={[
            { key: 'id', label: 'ID' },
            { key: 'title', label: 'Název' },
            { key: 'documentType', label: 'Typ' },
            {
              key: 'content',
              label: 'Ukázka',
              render: (row) => String(row.content ?? '').slice(0, 160)
            }
          ]}
        />
      </Section>
    </>
  );
}
