import { describe, it, expect, beforeEach } from 'vitest';
import { api, PIPELINE } from './api';

beforeEach(() => {
  localStorage.clear();
  api.reset();
});

describe('api', () => {
  it('seeds clients and opportunities', async () => {
    const clients = await api.getClients();
    const opps = await api.getOpportunities();
    expect(clients.length).toBeGreaterThan(0);
    expect(opps.length).toBe(20);
  });

  it('filters clients by search', async () => {
    const all = await api.getClients();
    const first = all[0];
    const found = await api.getClients(first.company);
    expect(found.some((c) => c.id === first.id)).toBe(true);
  });

  it('moves an opportunity to a new stage', async () => {
    const opps = await api.getOpportunities();
    const o = opps[0];
    const target = o.stage === 'won' ? 'lost' : 'won';
    const moved = await api.moveOpportunity(o.id, target);
    expect(moved.stage).toBe(target);
  });

  it('computes a dashboard with weighted forecast', async () => {
    const d = await api.getDashboard();
    expect(d.byStage.length).toBeGreaterThan(0);
    expect(d.forecast).toBeGreaterThanOrEqual(0);
    expect(d.conversion).toBeGreaterThanOrEqual(0);
    expect(d.conversion).toBeLessThanOrEqual(100);
  });

  it('exposes pipeline stages with probabilities', () => {
    expect(PIPELINE.every((p) => p.probability >= 0 && p.probability <= 1)).toBe(true);
  });

  it('deletes a client and its opportunities', async () => {
    const clients = await api.getClients();
    const target = clients[0];
    await api.deleteClient(target.id);
    const after = await api.getClients();
    const opps = await api.getOpportunities();
    expect(after.some((c) => c.id === target.id)).toBe(false);
    expect(opps.some((o) => o.clientId === target.id)).toBe(false);
  });

  it('toggles an activity done state', async () => {
    const acts = await api.getActivities();
    const a = acts[0];
    const toggled = await api.toggleActivity(a.id);
    expect(toggled.done).toBe(!a.done);
  });

  it('builds a report with totals and rows', async () => {
    const r = await api.getReport('12m');
    expect(r.months).toBe(12);
    expect(r.byMonth.length).toBe(12);
    expect(r.wonValue).toBeGreaterThanOrEqual(0);
    expect(r.rows.length).toBe(r.wonCount);
    expect(r.conversion).toBeLessThanOrEqual(100);
  });
});
