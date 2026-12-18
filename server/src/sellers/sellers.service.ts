import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class SellersService {
  constructor(private prisma: PrismaService) {}
  findAll(userId: string) {
    return this.prisma.seller.findMany({ where: { userId }, orderBy: { name: 'asc' } });
  }
}
