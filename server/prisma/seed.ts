import { PrismaClient, Stage, ClientType } from '@prisma/client';
import * as bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  const password = await bcrypt.hash('demo1234', 10);
  const user = await prisma.user.upsert({
    where: { email: 'gabriel@saleshub.app' },
    update: {},
    create: { email: 'gabriel@saleshub.app', name: 'Gabriel', password },
  });

  const sellers = await Promise.all(
    [
      { name: 'Ana Prado', color: '#6366f1' },
      { name: 'Bruno Costa', color: '#8b5cf6' },
      { name: 'Carla Dias', color: '#059669' },
      { name: 'Diego Melo', color: '#d97706' },
    ].map((s) => prisma.seller.create({ data: { ...s, userId: user.id } })),
  );

  const companies = ['Acme S.A.', 'Globex', 'Umbrella Ltda', 'Initech', 'Soylent', 'Hooli'];
  const clients = await Promise.all(
    companies.map((company, i) =>
      prisma.client.create({
        data: {
          name: `Contato ${i + 1}`,
          company,
          email: `contato${i + 1}@${company.toLowerCase().replace(/[^a-z]/g, '')}.com`,
          phone: `(11) 9${80000000 + i}`,
          type: i % 3 === 0 ? ClientType.person : ClientType.company,
          tags: [['Inbound', 'Enterprise', 'SMB'][i % 3]],
          userId: user.id,
        },
      }),
    ),
  );

  const stages: Stage[] = [Stage.lead, Stage.qualified, Stage.proposal, Stage.negotiation, Stage.won, Stage.lost];
  for (let i = 0; i < 18; i++) {
    const d = new Date();
    d.setDate(d.getDate() + (i % 40) - 10);
    await prisma.opportunity.create({
      data: {
        title: `Oportunidade ${i + 1}`,
        value: 4000 + (i * 2600) % 40000,
        stage: stages[i % stages.length],
        closeDate: d,
        clientId: clients[i % clients.length].id,
        sellerId: sellers[i % sellers.length].id,
        userId: user.id,
      },
    });
  }

  console.log('Seed concluído: usuário gabriel@saleshub.app / demo1234');
}

main().finally(() => prisma.$disconnect());
