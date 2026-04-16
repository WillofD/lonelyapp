import { Controller, Post, Get, Body, UseGuards } from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
} from '@nestjs/swagger';
import { MatchingService } from './matching.service';
import { FindMatchDto } from './dto/find-match.dto';
import { MatchResponseDto } from './dto/match-response.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { CurrentUser } from '../auth/decorators';

@ApiTags('Matching')
@Controller('matching')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class MatchingController {
  constructor(private readonly matchingService: MatchingService) {}

  @Post('find')
  @ApiOperation({
    summary: 'Find a matching agent',
    description:
      'Auto-match user with an available agent based on preferences (language, gender, specialties). Uses round-robin load balancing.',
  })
  @ApiResponse({
    status: 200,
    description: 'Agent matched successfully',
    type: MatchResponseDto,
  })
  @ApiResponse({ status: 404, description: 'No agents available' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  async findMatch(
    @CurrentUser() user: any,
    @Body() dto: FindMatchDto,
  ): Promise<MatchResponseDto> {
    return await this.matchingService.findMatch(user.id, dto);
  }

  @Get('stats')
  @ApiOperation({
    summary: 'Get matching statistics',
    description:
      'Get statistics about agent availability (total, active, busy, offline)',
  })
  @ApiResponse({ status: 200, description: 'Statistics retrieved' })
  async getMatchingStats() {
    const stats = await this.matchingService.getMatchingStats();
    return {
      success: true,
      data: stats,
    };
  }
}
