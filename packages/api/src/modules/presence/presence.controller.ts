import { Controller, Post, Get, UseGuards } from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
} from '@nestjs/swagger';
import { PresenceService } from './presence.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { CurrentUser } from '../auth/decorators';

@ApiTags('Presence')
@Controller('presence')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class PresenceController {
  constructor(private readonly presenceService: PresenceService) {}

  @Post('heartbeat')
  @ApiOperation({
    summary: 'Agent heartbeat',
    description: 'Updates agent online status (called every 30s by agent app)',
  })
  @ApiResponse({ status: 200, description: 'Heartbeat received' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  async heartbeat(@CurrentUser() user: any) {
    // Note: This should be called by agent app with agent JWT
    const agentId = user.id; // Assuming agent uses same auth
    await this.presenceService.heartbeat(agentId);
    return { success: true, message: 'Heartbeat received' };
  }

  @Get('online-agents')
  @ApiOperation({
    summary: 'Get online agents',
    description: 'Returns list of currently online agent IDs',
  })
  @ApiResponse({ status: 200, description: 'Online agents retrieved' })
  async getOnlineAgents() {
    const agentIds = await this.presenceService.getOnlineAgents();
    return {
      onlineAgents: agentIds,
      count: agentIds.length,
    };
  }
}
