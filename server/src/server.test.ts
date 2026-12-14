import assert from 'node:assert/strict';
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { after, before, describe, it } from 'node:test';

const testDbPath = path.join('/tmp', `sim-api-test-${Date.now()}.db`);
process.env.DB_PATH = testDbPath;

const { createApp } = await import('./app.ts');
const { closeDatabase } = await import('./config/database.ts');

let server: http.Server;
let baseUrl = '';

async function request(
  method: string,
  urlPath: string,
  options?: { token?: string; body?: unknown },
): Promise<{ status: number; data: any }> {
  const res = await fetch(`${baseUrl}${urlPath}`, {
    method,
    headers: {
      'Content-Type': 'application/json',
      ...(options?.token ? { Authorization: `Bearer ${options.token}` } : {}),
    },
    body: options?.body !== undefined ? JSON.stringify(options.body) : undefined,
  });
  const data = await res.json();
  return { status: res.status, data };
}

describe('Content Simulator Backend Services', () => {
  before(async () => {
    const app = createApp();
    server = http.createServer(app);
    await new Promise<void>((resolve) => {
      server.listen(0, '127.0.0.1', () => {
        const addr = server.address();
        if (addr && typeof addr === 'object') {
          baseUrl = `http://127.0.0.1:${addr.port}`;
        }
        resolve();
      });
    });
  });

  after(async () => {
    await new Promise<void>((resolve) => server.close(() => resolve()));
    closeDatabase();
    for (const suffix of ['', '-wal', '-shm']) {
      const f = `${testDbPath}${suffix}`;
      if (fs.existsSync(f)) fs.unlinkSync(f);
    }
  });

  it('seeds demo accounts and handles creator pricing, forecast, listing, buying, usage, and delisting', async () => {
    // 1. Health & Demo Accounts
    const health = await request('GET', '/api/health');
    assert.equal(health.status, 200);
    assert.equal(health.data.ok, true);

    const demoAccounts = await request('GET', '/api/users/demo-accounts');
    assert.equal(demoAccounts.status, 200);
    assert.equal(demoAccounts.data.accounts.length, 3);

    const alexAuth = await request('POST', '/api/users/demo-login', { body: { userId: 'usr_alex' } });
    assert.equal(alexAuth.status, 200);
    const alexToken = alexAuth.data.token as string;

    const mayaAuth = await request('POST', '/api/users/demo-login', { body: { userId: 'usr_maya' } });
    assert.equal(mayaAuth.status, 200);
    const mayaToken = mayaAuth.data.token as string;

    // 2. Creator: Draft -> Price it -> Forecast -> Manual Override -> List it!
    const draftRes = await request('POST', '/api/creator/contents/draft', {
      token: alexToken,
      body: {
        title: 'Realtime Shader Architecture',
        description: 'Comprehensive video breakdown of GPU pipelines and lighting math.',
        contentType: 'video',
        category: 'Engineering',
        fileSizeBytes: 120 * 1024 * 1024,
      },
    });
    assert.equal(draftRes.status, 201);
    const createdId = draftRes.data.content.id as string;

    const estimateRes = await request('POST', '/api/creator/contents/price-estimate', {
      token: alexToken,
      body: {
        contentType: 'video',
        category: 'Engineering',
        fileSizeBytes: 120 * 1024 * 1024,
      },
    });
    assert.equal(estimateRes.status, 200);
    const suggestedPriceCents = estimateRes.data.estimate.suggestedPriceCents as number;
    assert.ok(suggestedPriceCents > 0);
    assert.ok(estimateRes.data.estimate.breakdown.length >= 3);
    assert.equal(estimateRes.data.defaultForecast.horizonDays, 14);

    // Custom 60-day forecast with manual price override
    const manualPriceCents = suggestedPriceCents + 600;
    const forecastRes = await request('POST', '/api/creator/contents/forecast', {
      token: alexToken,
      body: {
        contentType: 'video',
        category: 'Engineering',
        fileSizeBytes: 120 * 1024 * 1024,
        suggestedPriceCents,
        targetPriceCents: manualPriceCents,
        horizonDays: 60,
      },
    });
    assert.equal(forecastRes.status, 200);
    assert.equal(forecastRes.data.forecast.horizonDays, 60);
    assert.equal(forecastRes.data.forecast.isManualPrice, true);
    assert.equal(forecastRes.data.forecast.points.length, 60);

    const listRes = await request('POST', `/api/creator/contents/${createdId}/list`, {
      token: alexToken,
      body: {
        priceCents: manualPriceCents,
        suggestedPriceCents,
        pricingReason: estimateRes.data.estimate.summaryReason,
        pricingBreakdown: estimateRes.data.estimate.breakdown,
      },
    });
    assert.equal(listRes.status, 200);
    assert.equal(listRes.data.content.status, 'listed');
    assert.equal(listRes.data.content.isManualPrice, true);

    // Creator updates price once to generate a second price history point
    const updatedPriceCents = manualPriceCents + 250;
    const priceUpdateRes = await request('PATCH', `/api/creator/contents/${createdId}/price`, {
      token: alexToken,
      body: { priceCents: updatedPriceCents },
    });
    assert.equal(priceUpdateRes.status, 200);
    assert.equal(priceUpdateRes.data.content.priceCents, updatedPriceCents);

    // Maya inspects listing detail page API (price history + forecast + breakdown)
    const detailRes = await request('GET', `/api/buyer/catalog/${createdId}`, { token: mayaToken });
    assert.equal(detailRes.status, 200);
    assert.equal(detailRes.data.detail.priceHistory.length, 2);
    assert.equal(detailRes.data.detail.forecast14d.horizonDays, 14);
    assert.equal(detailRes.data.detail.ownershipStatus, 'available');

    // 3. Buyer: Creator cannot buy own content; Maya can add to cart & checkout
    const alexBuyOwn = await request('POST', '/api/buyer/cart', {
      token: alexToken,
      body: { contentId: createdId },
    });
    assert.equal(alexBuyOwn.status, 403);

    const mayaCatalogBefore = await request('GET', '/api/buyer/catalog', { token: mayaToken });
    const newItemForMaya = mayaCatalogBefore.data.items.find((i: any) => i.id === createdId);
    assert.equal(newItemForMaya.ownershipStatus, 'available');

    const addCartRes = await request('POST', '/api/buyer/cart', {
      token: mayaToken,
      body: { contentId: createdId },
    });
    assert.equal(addCartRes.status, 201);
    assert.equal(addCartRes.data.items.length, 1);

    const checkoutRes = await request('POST', '/api/buyer/checkout', {
      token: mayaToken,
      body: {},
    });
    assert.equal(checkoutRes.status, 201);
    assert.equal(checkoutRes.data.order.totalAmountCents, updatedPriceCents);

    // Dashboard now marks it as purchased for Maya
    const mayaCatalogAfter = await request('GET', '/api/buyer/catalog', { token: mayaToken });
    const purchasedItemForMaya = mayaCatalogAfter.data.items.find((i: any) => i.id === createdId);
    assert.equal(purchasedItemForMaya.ownershipStatus, 'purchased');

    // Maya uses the content
    const useRes = await request('POST', `/api/buyer/use/${createdId}`, { token: mayaToken });
    assert.equal(useRes.status, 200);
    assert.equal(useRes.data.content.useCount, 1);

    // 4. Delist by Alex: hidden from Purchase Dashboard, still accessible in Maya's library!
    const delistRes = await request('POST', `/api/creator/contents/${createdId}/delist`, {
      token: alexToken,
    });
    assert.equal(delistRes.status, 200);
    assert.equal(delistRes.data.content.status, 'delisted');

    const mayaCatalogAfterDelist = await request('GET', '/api/buyer/catalog', { token: mayaToken });
    assert.equal(
      mayaCatalogAfterDelist.data.items.some((i: any) => i.id === createdId),
      false,
    );

    const mayaLibrary = await request('GET', '/api/buyer/library', { token: mayaToken });
    const libEntry = mayaLibrary.data.items.find((i: any) => i.contentId === createdId);
    assert.ok(libEntry);
    assert.equal(libEntry.currentStatus, 'delisted');
    assert.equal(libEntry.purchasePriceCents, updatedPriceCents);
  });
});
