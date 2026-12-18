import { Injectable, NotFoundException } from '@nestjs/common';
import { Prisma, Stage } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { CreateOpportunityDto, UpdateOpportunityDto } from './dto';

const include = { client: true, seller: true } satisfies Prisma.OpportunityInclude;

@Injectable()
export class OpportunitiesService {
  constructor(private prisma: PrismaService) {}

  findAll(userId: string, stage?: Stage) {
    return this.prisma.opportunity.findMany({
      where: { userId, ...(stage && { stage }) },
      include,
      orderBy: { createdAt: 'desc' },
    });
  }

  create(userId: string, dto: CreateOpportunityDto) {
    const { closeDate, ...rest } = dto;
    return this.prisma.opportunity.create({
      data: { ...rest, closeDate: new Date(closeDate), userId },
      include,
    });
  }

  async update(userId: string, id: string, dto: UpdateOpportunityDto) {
    await this.ensureOwner(userId, id);
    const { closeDate, ...rest } = dto;
    return this.prisma.opportunity.update({
      where: { id },
      data: { ...rest, ...(closeDate && { closeDate: new Date(closeDate) }) },
      include,
    });
  }

  async move(userId: string, id: string, stage: Stage) {
    await this.ensureOwner(userId, id);
    return this.prisma.opportunity.update({ where: { id }, data: { stage }, include });
  }

  async remove(userId: string, id: string) {
    await this.ensureOwner(userId, id);
    await this.prisma.opportunity.delete({ where: { id } });
    return { ok: true };
  }

  private async ensureOwner(userId: string, id: string) {
    const opp = await this.prisma.opportunity.findFirst({ where: { id, userId } });
    if (!opp) throw new NotFoundException('Oportunidade não encontrada');
  }
}
