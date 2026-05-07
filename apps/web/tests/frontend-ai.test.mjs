import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { describe, it } from 'node:test';

const root = new URL('../', import.meta.url);

async function source(path) {
  return readFile(new URL(path, root), 'utf8');
}

describe('frontend AI safety indicators', () => {
  it('AI assistant posílá syntheticData/demoMode a zobrazuje demo badge', async () => {
    const page = await source('src/app/assistant/page.tsx');

    assert.match(page, /syntheticData: true/);
    assert.match(page, /demoMode: true/);
    assert.match(page, /AiSafetyBadge/);
  });

  it('AI stránky zobrazují runtime informaci pro mock provider', async () => {
    const assistant = await source('src/app/assistant/page.tsx');
    const briefing = await source('src/app/general-briefing/page.tsx');

    assert.match(assistant, /AiRuntimeNotice/);
    assert.match(briefing, /AiRuntimeNotice/);
  });

  it('login je vyžadován před chráněnými stránkami', async () => {
    const middleware = await source('src/middleware.ts');

    assert.match(middleware, /sandbox_session/);
    assert.match(middleware, /\/login/);
  });

  it('scenario a document intelligence používají backend AI Gateway, ne frontend provider', async () => {
    const scenario = await source('src/app/scenario/page.tsx');
    const documents = await source('src/app/documents/page.tsx');

    assert.match(scenario, /\/ai\/scenario-explanation/);
    assert.match(documents, /\/documents\/extract/);
    assert.doesNotMatch(scenario + documents, /OPENAI_API_KEY/);
  });

  it('ADMIN stránka zobrazuje stav AI provideru přes backend status endpoint', async () => {
    const admin = await source('src/app/admin/page.tsx');

    assert.match(admin, /\/ai\/status/);
    assert.match(admin, /AI Gateway status/);
  });
});
