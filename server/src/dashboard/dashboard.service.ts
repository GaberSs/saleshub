import { Injectable } from '@nestjs/common';
import { Stage } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';

const PROB: Record<Stage, number> = { lead: 0.1, qualified: 0.3, proposal: 0.6, negotiation: 0.8, won: 1, lost: 0 };

@Injectable()
export class DashboardService {
  constructor(private prisma: PrismaService) {}

  async summary(userId: string) {
    const opps = await this.prisma.opportunity.findMany({
      where: { userId },
      include: { seller: true },
    });
    const num = (v: unknown) => Number(v);
    const open = opps.filter((o) => o.stage !== 'won' && o.stage !== 'lost');
    const won = opps.filter((o) => o.stage === 'won');
    const lost = opps.filter((o) => o.stage === 'lost');
    const closed = won.length + lost.length;
    const forecast = open.reduce((s, o) => s + num(o.value) * PROB[o.stage], 0);

    const sellerMap = new Map<string, { seller: string; color: string; won: number; open: number }>();
    for (const o of opps) {
      const key = o.sellerId;
      const cur = sellerMap.get(key) ?? { seller: o.seller.name, color: o.seller.color, won: 0, open: 0 };
      if (o.stage === 'won') cur.won += num(o.value);
      if (o.stage !== 'won' && o.stage !== 'lost') cur.open += 1;
      sellerMap.set(key, cur);
    }

    return {
      totalOpen: open.length,
      wonValue: won.reduce((s, o) => s + num(o.value), 0),
      wonCount: won.length,
      lostCount: lost.length,
      conversion: closed ? (won.length / closed) * 100 : 0,
      forecast,
      bySeller: [...sellerMap.values()].sort((a, b) => b.won - a.won),
    };
  }
}
