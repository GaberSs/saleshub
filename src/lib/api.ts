/* ---------------- Types ---------------- */
export type Stage = 'lead' | 'qualified' | 'proposal' | 'negotiation' | 'won' | 'lost';

export const PIPELINE: { id: Stage; label: string; color: string; probability: number }[] = [
  { id: 'lead', label: 'Lead', color: '#64748b', probability: 0.1 },
  { id: 'qualified', label: 'Qualificado', color: '#6366f1', probability: 0.3 },
  { id: 'proposal', label: 'Proposta', color: '#8b5cf6', probability: 0.6 },
  { id: 'negotiation', label: 'Negociação', color: '#d97706', probability: 0.8 },
  { id: 'won', label: 'Ganho', color: '#059669', probability: 1 },
];

export interface Seller { id: string; name: string; color: string; }
export interface Client {
  id: string;
  name: string;
  company: string;
  email: string;
  phone: string;
  type: 'person' | 'company';
  tags: string[];
}
export interface Opportunity {
  id: string;
  title: string;
  clientId: string;
  value: number;
  stage: Stage;
  sellerId: string;
  closeDate: string;
  createdAt: string;
}
interface DB {
  sellers: Seller[];
  clients: Client[];
  opportunities: Opportunity[];
}

/* ---------------- Store ---------------- */
const KEY = 'saleshub-db';
const uid = (p: string) => p + '_' + Math.random().toString(36).slice(2, 9);
const delay = <T>(v: T, ms = 300) => new Promise<T>((r) => setTimeout(() => r(v), ms));

function seed(): DB {
  const sellers: Seller[] = [
    { id: 's_ana', name: 'Ana Prado', color: '#6366f1' },
    { id: 's_bruno', name: 'Bruno Costa', color: '#8b5cf6' },
    { id: 's_carla', name: 'Carla Dias', color: '#059669' },
    { id: 's_diego', name: 'Diego Melo', color: '#d97706' },
  ];
  const companies = ['Acme S.A.', 'Globex', 'Umbrella Ltda', 'Initech', 'Soylent', 'Hooli', 'Vehement', 'Massive Dynamic', 'Stark Ind.', 'Wayne Co.', 'Oscorp', 'Cyberdyne'];
  const names = ['Marina Lopes', 'Rafael Nunes', 'Juliana Reis', 'Pedro Alves', 'Beatriz Souza', 'Thiago Rocha', 'Camila Pires', 'Lucas Fonseca', 'Aline Castro', 'Rodrigo Lima', 'Fernanda Góis', 'Vitor Barros'];
  const clients: Client[] = companies.map((company, i) => ({
    id: uid('cli'),
    name: names[i],
    company,
    email: names[i].toLowerCase().replace(/[^a-z]/g, '.') + '@' + company.toLowerCase().replace(/[^a-z]/g, '') + '.com',
    phone: '(11) 9' + String(80000000 + i * 137).slice(0, 8),
    type: i % 4 === 0 ? 'person' : 'company',
    tags: [['Inbound', 'Enterprise', 'SMB', 'Parceiro'][i % 4]],
  }));

  const titles = ['Implantação do plano Pro', 'Licenças anuais', 'Expansão de contas', 'Migração de sistema', 'Consultoria', 'Renovação', 'Novo projeto', 'Upsell módulo BI', 'Pacote enterprise', 'POC técnica'];
  // realistic spread with more deals early in the funnel and several closed
  const dist: Stage[] = ['lead', 'lead', 'lead', 'qualified', 'qualified', 'qualified', 'qualified', 'proposal', 'proposal', 'proposal', 'negotiation', 'negotiation', 'won', 'won', 'won', 'won', 'won', 'lost', 'lost', 'qualified'];
  const opportunities: Opportunity[] = [];
  for (let i = 0; i < 20; i++) {
    const stage = dist[i];
    const d = new Date();
    if (stage === 'won' || stage === 'lost') {
      // closed deals: spread the close date across the last ~5 months
      d.setMonth(d.getMonth() - ((i * 7) % 5));
      d.setDate(3 + ((i * 5) % 24));
    } else {
      // open deals: expected close in the near future
      d.setDate(d.getDate() + ((i * 11) % 50) + 3);
    }
    const created = new Date();
    created.setDate(created.getDate() - ((i * 7) % 90));
    opportunities.push({
      id: uid('opp'),
      title: titles[i % titles.length],
      clientId: clients[i % clients.length].id,
      value: 4000 + ((i * 2600) % 46000),
      stage,
      sellerId: sellers[i % sellers.length].id,
      closeDate: d.toISOString().slice(0, 10),
      createdAt: created.toISOString().slice(0, 10),
    });
  }
  return { sellers, clients, opportunities };
}

function load(): DB {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) return JSON.parse(raw);
  } catch { /* ignore */ }
  const db = seed();
  save(db);
  return db;
}
function save(db: DB) {
  try { localStorage.setItem(KEY, JSON.stringify(db)); } catch { /* ignore */ }
}
let db = load();
const persist = () => save(db);

/* ---------------- API ---------------- */
export interface Session { name: string; email: string; }
export type OpportunityView = Opportunity & { client: Client; seller: Seller };

const hydrate = (o: Opportunity): OpportunityView => ({
  ...o,
  client: db.clients.find((c) => c.id === o.clientId)!,
  seller: db.sellers.find((s) => s.id === o.sellerId)!,
});

export const api = {
  async login(email: string): Promise<Session> { return delay({ name: 'Gabriel', email }, 450); },

  async getSellers() { return delay(db.sellers); },

  async getClients(search?: string) {
    let rows = [...db.clients];
    if (search) {
      const q = search.toLowerCase();
      rows = rows.filter((c) => c.name.toLowerCase().includes(q) || c.company.toLowerCase().includes(q) || c.email.toLowerCase().includes(q));
    }
    return delay(rows);
  },
  async createClient(dto: Omit<Client, 'id'>) { const c = { ...dto, id: uid('cli') }; db.clients.push(c); persist(); return delay(c); },
  async updateClient(id: string, dto: Partial<Client>) { db.clients = db.clients.map((c) => (c.id === id ? { ...c, ...dto } : c)); persist(); return delay(db.clients.find((c) => c.id === id)!); },
  async deleteClient(id: string) { db.clients = db.clients.filter((c) => c.id !== id); db.opportunities = db.opportunities.filter((o) => o.clientId !== id); persist(); return delay(true); },

  async getOpportunities() { return delay(db.opportunities.map(hydrate)); },
  async createOpportunity(dto: Omit<Opportunity, 'id' | 'createdAt'>) {
    const o: Opportunity = { ...dto, id: uid('opp'), createdAt: new Date().toISOString().slice(0, 10) };
    db.opportunities.push(o); persist(); return delay(hydrate(o));
  },
  async updateOpportunity(id: string, dto: Partial<Opportunity>) { db.opportunities = db.opportunities.map((o) => (o.id === id ? { ...o, ...dto } : o)); persist(); return delay(hydrate(db.opportunities.find((o) => o.id === id)!)); },
  async moveOpportunity(id: string, stage: Stage) { return this.updateOpportunity(id, { stage }); },
  async deleteOpportunity(id: string) { db.opportunities = db.opportunities.filter((o) => o.id !== id); persist(); return delay(true); },

  async getDashboard() {
    const opps = db.opportunities;
    const open = opps.filter((o) => o.stage !== 'won' && o.stage !== 'lost');
    const won = opps.filter((o) => o.stage === 'won');
    const lost = opps.filter((o) => o.stage === 'lost');
    const closed = won.length + lost.length;
    const prob = (s: Stage) => PIPELINE.find((p) => p.id === s)?.probability ?? 0;
    const forecast = open.reduce((sum, o) => sum + o.value * prob(o.stage), 0);

    const bySeller = db.sellers.map((s) => {
      const sOpps = opps.filter((o) => o.sellerId === s.id);
      return {
        seller: s.name,
        color: s.color,
        won: sOpps.filter((o) => o.stage === 'won').reduce((a, o) => a + o.value, 0),
        open: sOpps.filter((o) => o.stage !== 'won' && o.stage !== 'lost').length,
      };
    }).sort((a, b) => b.won - a.won);

    const byStage = PIPELINE.filter((p) => p.id !== 'won').concat([{ id: 'won', label: 'Ganho', color: '#059669', probability: 1 }]).map((p) => ({
      stage: p.label,
      color: p.color,
      count: opps.filter((o) => o.stage === p.id).length,
      value: opps.filter((o) => o.stage === p.id).reduce((a, o) => a + o.value, 0),
    }));

    // last 6 months won value
    const evolution: { month: string; value: number }[] = [];
    const now = new Date();
    for (let i = 5; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const ym = d.toISOString().slice(0, 7);
      evolution.push({ month: ym, value: won.filter((o) => o.closeDate.startsWith(ym)).reduce((a, o) => a + o.value, 0) });
    }

    return delay({
      totalOpen: open.length,
      wonValue: won.reduce((a, o) => a + o.value, 0),
      wonCount: won.length,
      forecast,
      conversion: closed ? (won.length / closed) * 100 : 0,
      lostCount: lost.length,
      bySeller,
      byStage,
      evolution,
    });
  },

  reset() { db = seed(); save(db); },
};

export type DashboardData = Awaited<ReturnType<typeof api.getDashboard>>;
