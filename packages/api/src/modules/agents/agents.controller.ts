import { Controller, Get, Post, Patch, Param, Query, Body, UseGuards } from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
  ApiParam,
} from '@nestjs/swagger';
import { AgentsService } from './agents.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { CurrentUser } from '../auth/decorators';
import { User } from '../users/user.entity';
import { ListAgentsDto, AgentResponseDto, AgentListResponseDto } from './dto';
import { Gender } from './agent.entity';

interface RegisterHostDto {
  name: string;
  gender: Gender;
  languages: string[];
  bio?: string;
  dateOfBirth?: string;
  interestTags?: string[];
}

interface UpdateProfileDto {
  name?: string;
  bio?: string;
  languages?: string[];
  interestTags?: string[];
  upiId?: string;
  bankAccountName?: string;
  bankAccountNumber?: string;
  bankIfsc?: string;
  availabilitySchedule?: Record<string, string[]>;
}

interface SubmitKycDto {
  kycIdDocUrl: string;
  kycSelfieUrl: string;
  dateOfBirth: string;
  upiId?: string;
}

@ApiTags('Agents')
@Controller('agents')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class AgentsController {
  constructor(private readonly agentsService: AgentsService) {}

  @Get()
  @ApiOperation({ summary: 'Get list of all agents' })
  @ApiResponse({ status: 200, type: AgentListResponseDto })
  async listAgents(@Query() dto: ListAgentsDto): Promise<AgentListResponseDto> {
    return this.agentsService.listAgents(dto);
  }

  @Get('available')
  @ApiOperation({ summary: 'Get available agents (ACTIVE status)' })
  @ApiResponse({ status: 200, type: AgentListResponseDto })
  async getAvailableAgents(@Query() dto: ListAgentsDto): Promise<AgentListResponseDto> {
    return this.agentsService.getAvailableAgents(dto);
  }

  // me/* routes must be defined before :id to avoid Express treating "me" as an id param

  @Post('register')
  @ApiOperation({ summary: 'Register as host (self-onboarding)' })
  async registerHost(@CurrentUser() user: User, @Body() dto: RegisterHostDto) {
    const agent = await this.agentsService.registerHost(user.id, user.phone, dto);
    return { success: true, agentId: agent.id, approvalStatus: agent.approvalStatus };
  }

  @Get('me/profile')
  @ApiOperation({ summary: 'Get own host profile' })
  async getMyProfile(@CurrentUser() user: User) {
    return this.agentsService.getMyProfile(user.id);
  }

  @Patch('me/profile')
  @ApiOperation({ summary: 'Update own host profile' })
  async updateMyProfile(@CurrentUser() user: User, @Body() dto: UpdateProfileDto) {
    return this.agentsService.updateMyProfile(user.id, dto);
  }

  @Post('me/kyc')
  @ApiOperation({ summary: 'Submit KYC documents' })
  async submitKyc(@CurrentUser() user: User, @Body() dto: SubmitKycDto) {
    return this.agentsService.submitKyc(user.id, dto);
  }

  @Post('me/training-complete')
  @ApiOperation({ summary: 'Mark training as completed' })
  async completeTraining(@CurrentUser() user: User) {
    return this.agentsService.completeTraining(user.id);
  }

  @Patch('me/status')
  @ApiOperation({ summary: 'Go online or offline' })
  async setStatus(@CurrentUser() user: User, @Body() dto: { online: boolean }) {
    return this.agentsService.setOnlineStatus(user.id, dto.online);
  }

  @Get('me/earnings')
  @ApiOperation({ summary: 'Get host earnings summary' })
  async getEarnings(@CurrentUser() user: User) {
    return this.agentsService.getHostEarnings(user.id);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get agent by ID' })
  @ApiParam({ name: 'id', example: '123e4567-e89b-12d3-a456-426614174000' })
  @ApiResponse({ status: 200, type: AgentResponseDto })
  @ApiResponse({ status: 404, description: 'Agent not found' })
  async getAgentById(@Param('id') id: string): Promise<AgentResponseDto> {
    return this.agentsService.getAgentById(id);
  }
}
