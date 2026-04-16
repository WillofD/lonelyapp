import { Controller, Get, Param, Query, UseGuards } from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
  ApiParam,
} from '@nestjs/swagger';
import { AgentsService } from './agents.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { ListAgentsDto, AgentResponseDto, AgentListResponseDto } from './dto';

@ApiTags('Agents')
@Controller('agents')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class AgentsController {
  constructor(private readonly agentsService: AgentsService) {}

  @Get()
  @ApiOperation({
    summary: 'Get list of all agents',
    description:
      'Returns paginated list of agents with optional filters (status, gender, language, rating, specialty)',
  })
  @ApiResponse({
    status: 200,
    description: 'List of agents retrieved successfully',
    type: AgentListResponseDto,
  })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  async listAgents(@Query() dto: ListAgentsDto): Promise<AgentListResponseDto> {
    return this.agentsService.listAgents(dto);
  }

  @Get('available')
  @ApiOperation({
    summary: 'Get list of available agents',
    description:
      'Returns only agents with ACTIVE status (ready to take calls)',
  })
  @ApiResponse({
    status: 200,
    description: 'List of available agents retrieved successfully',
    type: AgentListResponseDto,
  })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  async getAvailableAgents(
    @Query() dto: ListAgentsDto,
  ): Promise<AgentListResponseDto> {
    return this.agentsService.getAvailableAgents(dto);
  }

  @Get(':id')
  @ApiOperation({
    summary: 'Get agent by ID',
    description: 'Returns detailed information about a specific agent',
  })
  @ApiParam({ name: 'id', example: '123e4567-e89b-12d3-a456-426614174000' })
  @ApiResponse({
    status: 200,
    description: 'Agent details retrieved successfully',
    type: AgentResponseDto,
  })
  @ApiResponse({ status: 404, description: 'Agent not found' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  async getAgentById(@Param('id') id: string): Promise<AgentResponseDto> {
    return this.agentsService.getAgentById(id);
  }
}
