import { Controller, Post, Get, Param, Body, UseGuards } from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
  ApiParam,
} from '@nestjs/swagger';
import { CallsService } from './calls.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { CurrentUser } from '../auth/decorators';
import { User } from '../users/user.entity';
import {
  InitiateCallDto,
  InitiateCallResponseDto,
  EndCallResponseDto,
  RateCallDto,
  RateCallResponseDto,
} from './dto';

@ApiTags('Calls')
@Controller('calls')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class CallsController {
  constructor(private readonly callsService: CallsService) {}

  @Post('initiate')
  @ApiOperation({
    summary: 'Initiate call with agent',
    description:
      'Checks balance, creates call record, generates Agora token. First call ₹1, regular ₹10',
  })
  @ApiResponse({
    status: 201,
    description: 'Call initiated successfully',
    type: InitiateCallResponseDto,
  })
  @ApiResponse({ status: 400, description: 'Insufficient balance or agent not available' })
  @ApiResponse({ status: 404, description: 'Agent not found' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  async initiateCall(
    @CurrentUser() user: User,
    @Body() dto: InitiateCallDto,
  ): Promise<InitiateCallResponseDto> {
    return this.callsService.initiateCall(user.id, dto);
  }

  @Post(':id/end')
  @ApiOperation({
    summary: 'End call',
    description: 'Ends the call, calculates duration and final charges',
  })
  @ApiParam({ name: 'id', example: '123e4567-e89b-12d3-a456-426614174000' })
  @ApiResponse({
    status: 200,
    description: 'Call ended successfully',
    type: EndCallResponseDto,
  })
  @ApiResponse({ status: 404, description: 'Call not found' })
  @ApiResponse({ status: 400, description: 'Call already ended' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  async endCall(
    @CurrentUser() user: User,
    @Param('id') callId: string,
  ): Promise<EndCallResponseDto> {
    return this.callsService.endCall(user.id, callId);
  }

  @Get('history')
  @ApiOperation({
    summary: 'Get call history',
    description: 'Returns user\'s call history (last 50 calls)',
  })
  @ApiResponse({
    status: 200,
    description: 'Call history retrieved successfully',
  })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  async getCallHistory(@CurrentUser() user: User) {
    return this.callsService.getUserCallHistory(user.id);
  }

  @Post(':id/rate')
  @ApiOperation({
    summary: 'Rate a completed call',
    description: 'Submit 1-5 star rating with optional review and tags after call ends',
  })
  @ApiParam({ name: 'id', example: '123e4567-e89b-12d3-a456-426614174000' })
  @ApiResponse({ status: 201, description: 'Rating submitted', type: RateCallResponseDto })
  @ApiResponse({ status: 400, description: 'Call not ended yet' })
  @ApiResponse({ status: 409, description: 'Already rated' })
  @ApiResponse({ status: 404, description: 'Call not found' })
  async rateCall(
    @CurrentUser() user: User,
    @Param('id') callId: string,
    @Body() dto: RateCallDto,
  ): Promise<RateCallResponseDto> {
    return this.callsService.rateCall(user.id, callId, dto);
  }

  @Get(':id')
  @ApiOperation({
    summary: 'Get call details',
    description: 'Returns details of a specific call',
  })
  @ApiParam({ name: 'id', example: '123e4567-e89b-12d3-a456-426614174000' })
  @ApiResponse({
    status: 200,
    description: 'Call details retrieved successfully',
  })
  @ApiResponse({ status: 404, description: 'Call not found' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  async getCallDetails(
    @CurrentUser() user: User,
    @Param('id') callId: string,
  ) {
    return this.callsService.getCallById(user.id, callId);
  }
}
