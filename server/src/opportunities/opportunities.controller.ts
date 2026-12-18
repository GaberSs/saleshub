import { Body, Controller, Delete, Get, Param, Patch, Post, Query, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { CurrentUser, AuthUser } from '../auth/current-user.decorator';
import { OpportunitiesService } from './opportunities.service';
import { CreateOpportunityDto, MoveOpportunityDto, QueryOpportunityDto, UpdateOpportunityDto } from './dto';

@ApiTags('opportunities')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('opportunities')
export class OpportunitiesController {
  constructor(private opps: OpportunitiesService) {}

  @Get() findAll(@CurrentUser() u: AuthUser, @Query() q: QueryOpportunityDto) { return this.opps.findAll(u.id, q.stage); }
  @Post() create(@CurrentUser() u: AuthUser, @Body() dto: CreateOpportunityDto) { return this.opps.create(u.id, dto); }
  @Patch(':id') update(@CurrentUser() u: AuthUser, @Param('id') id: string, @Body() dto: UpdateOpportunityDto) { return this.opps.update(u.id, id, dto); }
  @Patch(':id/move') move(@CurrentUser() u: AuthUser, @Param('id') id: string, @Body() dto: MoveOpportunityDto) { return this.opps.move(u.id, id, dto.stage); }
  @Delete(':id') remove(@CurrentUser() u: AuthUser, @Param('id') id: string) { return this.opps.remove(u.id, id); }
}
