import { DataSource } from 'typeorm';
import * as bcrypt from 'bcrypt';
import { User } from '../../modules/users/user.entity';
import { Agent } from '../../modules/agents/agent.entity';
import { Wallet } from '../../modules/wallet/wallet.entity';
import { WalletTransaction } from '../../modules/wallet/wallet-transaction.entity';
import { AdminUser } from '../../modules/users/admin-user.entity';
import { Call } from '../../modules/calls/call.entity';
import { CallRating } from '../../modules/calls/call-rating.entity';
import {
  AgentStatus,
  Gender,
} from '../../modules/agents/agent.entity';
import {
  WalletType,
} from '../../modules/wallet/wallet.entity';
import {
  TransactionType,
  TransactionStatus,
} from '../../modules/wallet/wallet-transaction.entity';
import {
  CallStatus,
  CallType,
} from '../../modules/calls/call.entity';
import { AdminRole } from '../../modules/users/admin-user.entity';

export async function runInitialSeed(dataSource: DataSource) {
  console.log('🌱 Starting database seeding...\n');

  const userRepo = dataSource.getRepository(User);
  const agentRepo = dataSource.getRepository(Agent);
  const walletRepo = dataSource.getRepository(Wallet);
  const transactionRepo = dataSource.getRepository(WalletTransaction);
  const adminRepo = dataSource.getRepository(AdminUser);
  const callRepo = dataSource.getRepository(Call);
  const ratingRepo = dataSource.getRepository(CallRating);

  // ==================== ADMIN USERS ====================
  console.log('👤 Creating admin users...');

  const adminPassword = await bcrypt.hash('admin123', 10);

  const admin = adminRepo.create({
    email: 'admin@lonelyapp.local',
    passwordHash: adminPassword,
    name: 'Super Admin',
    role: AdminRole.SUPER_ADMIN,
    isActive: true,
    permissions: ['*'],
  });
  await adminRepo.save(admin);
  console.log('   ✅ Created Super Admin (admin@lonelyapp.local / admin123)\n');

  // ==================== USERS ====================
  console.log('👥 Creating users...');

  const users = [
    {
      phone: '+919876543210',
      name: 'Rahul Kumar',
      email: 'rahul@example.com',
      language: 'en',
      isFirstCall: true,
    },
    {
      phone: '+919876543211',
      name: 'Priya Sharma',
      email: 'priya@example.com',
      language: 'hi',
      isFirstCall: false,
    },
    {
      phone: '+919876543212',
      name: 'Amit Patel',
      email: 'amit@example.com',
      language: 'en',
      isFirstCall: false,
    },
  ];

  const createdUsers = [];
  for (const userData of users) {
    const user = userRepo.create(userData);
    const savedUser = await userRepo.save(user);
    createdUsers.push(savedUser);
    console.log(`   ✅ Created user: ${userData.name} (${userData.phone})`);
  }
  console.log('');

  // ==================== AGENTS ====================
  console.log('🎭 Creating agents...');

  const agents = [
    {
      phone: '+919876500001',
      name: 'Anjali Verma',
      email: 'anjali.agent@lonelyapp.com',
      bio: 'Friendly listener, loves to chat about life and relationships. Speaks English and Hindi fluently.',
      gender: Gender.FEMALE,
      age: 25,
      status: AgentStatus.ACTIVE,
      rating: 4.5,
      totalCalls: 150,
      totalMinutes: 4500,
      languages: ['en', 'hi'],
      specialties: ['relationships', 'motivation', 'casual-talk'],
      isVerified: true,
    },
    {
      phone: '+919876500002',
      name: 'Sneha Reddy',
      email: 'sneha.agent@lonelyapp.com',
      bio: 'Professional counselor with 3 years experience. Great at providing emotional support.',
      gender: Gender.FEMALE,
      age: 28,
      status: AgentStatus.ACTIVE,
      rating: 4.8,
      totalCalls: 320,
      totalMinutes: 9600,
      languages: ['en', 'te', 'ta'],
      specialties: ['counseling', 'stress-relief', 'mental-health'],
      isVerified: true,
    },
    {
      phone: '+919876500003',
      name: 'Rohan Mehta',
      email: 'rohan.agent@lonelyapp.com',
      bio: 'Fun conversations, tech talks, and career advice. Always ready to help!',
      gender: Gender.MALE,
      age: 30,
      status: AgentStatus.OFFLINE,
      rating: 4.2,
      totalCalls: 89,
      totalMinutes: 2670,
      languages: ['en'],
      specialties: ['career', 'technology', 'gaming'],
      isVerified: true,
    },
    {
      phone: '+919876500004',
      name: 'Meera Singh',
      email: 'meera.agent@lonelyapp.com',
      bio: 'Spiritual guidance, meditation, and mindfulness expert.',
      gender: Gender.FEMALE,
      age: 32,
      status: AgentStatus.BUSY,
      rating: 4.9,
      totalCalls: 500,
      totalMinutes: 15000,
      languages: ['en', 'hi', 'pa'],
      specialties: ['meditation', 'spirituality', 'wellness'],
      isVerified: true,
    },
  ];

  const createdAgents = [];
  for (const agentData of agents) {
    const agent = agentRepo.create(agentData);
    const savedAgent = await agentRepo.save(agent);
    createdAgents.push(savedAgent);
    console.log(`   ✅ Created agent: ${agentData.name} (${agentData.rating}⭐, ${agentData.totalCalls} calls)`);
  }
  console.log('');

  // ==================== USER WALLETS ====================
  console.log('💰 Creating user wallets...');

  const userWallets = [
    { user: createdUsers[0], balance: 500, totalDeposits: 500 },
    { user: createdUsers[1], balance: 200, totalDeposits: 300 },
    { user: createdUsers[2], balance: 1000, totalDeposits: 1500 },
  ];

  const createdUserWallets = [];
  for (const { user, balance, totalDeposits } of userWallets) {
    const wallet = walletRepo.create({
      type: WalletType.USER,
      userId: user.id,
      balance,
      totalDeposits,
      totalWithdrawals: 0,
      totalSpent: totalDeposits - balance,
      totalEarned: 0,
    });
    const savedWallet = await walletRepo.save(wallet);
    createdUserWallets.push(savedWallet);

    // Create deposit transaction
    const transaction = transactionRepo.create({
      walletId: savedWallet.id,
      type: TransactionType.DEPOSIT,
      amount: totalDeposits,
      balanceBefore: 0,
      balanceAfter: totalDeposits,
      status: TransactionStatus.COMPLETED,
      description: 'Initial wallet recharge',
    });
    await transactionRepo.save(transaction);

    console.log(`   ✅ Created wallet for ${user.name}: ₹${balance}`);
  }
  console.log('');

  // ==================== AGENT WALLETS ====================
  console.log('💼 Creating agent wallets...');

  const agentWallets = [
    { agent: createdAgents[0], balance: 2250, totalEarned: 2250 },
    { agent: createdAgents[1], balance: 4800, totalEarned: 4800 },
    { agent: createdAgents[2], balance: 1335, totalEarned: 1335 },
    { agent: createdAgents[3], balance: 7500, totalEarned: 7500 },
  ];

  for (const { agent, balance, totalEarned } of agentWallets) {
    const wallet = walletRepo.create({
      type: WalletType.AGENT,
      agentId: agent.id,
      balance,
      totalDeposits: 0,
      totalWithdrawals: 0,
      totalSpent: 0,
      totalEarned,
    });
    await walletRepo.save(wallet);
    console.log(`   ✅ Created wallet for ${agent.name}: ₹${balance} earned`);
  }
  console.log('');

  // ==================== SAMPLE CALLS ====================
  console.log('📞 Creating sample call history...');

  const sampleCalls = [
    {
      user: createdUsers[0],
      agent: createdAgents[0],
      callType: CallType.VIDEO,
      status: CallStatus.ENDED,
      durationSeconds: 300, // 5 minutes
      isFirstCall: true,
      totalCharge: 1.0, // First call rate
      startedAt: new Date(Date.now() - 86400000 * 2), // 2 days ago
      endedAt: new Date(Date.now() - 86400000 * 2 + 300000),
    },
    {
      user: createdUsers[1],
      agent: createdAgents[1],
      callType: CallType.VIDEO,
      status: CallStatus.ENDED,
      durationSeconds: 900, // 15 minutes
      isFirstCall: false,
      totalCharge: 30.0, // ₹1 for first 5min + ₹10 for next 5min + ₹10 for last 5min
      startedAt: new Date(Date.now() - 86400000), // 1 day ago
      endedAt: new Date(Date.now() - 86400000 + 900000),
    },
    {
      user: createdUsers[2],
      agent: createdAgents[3],
      callType: CallType.AUDIO,
      status: CallStatus.ENDED,
      durationSeconds: 1200, // 20 minutes
      isFirstCall: false,
      totalCharge: 40.0,
      startedAt: new Date(Date.now() - 3600000), // 1 hour ago
      endedAt: new Date(Date.now() - 3600000 + 1200000),
    },
  ];

  const createdCalls = [];
  for (const callData of sampleCalls) {
    const call = callRepo.create({
      userId: callData.user.id,
      agentId: callData.agent.id,
      callType: callData.callType,
      status: callData.status,
      agoraChannelName: `ch_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      startedAt: callData.startedAt,
      endedAt: callData.endedAt,
      durationSeconds: callData.durationSeconds,
      chargePerInterval: callData.isFirstCall ? 1.0 : 10.0,
      totalCharge: callData.totalCharge,
      isFirstCall: callData.isFirstCall,
      endReason: 'User ended call',
    });
    const savedCall = await callRepo.save(call);
    createdCalls.push(savedCall);
    console.log(`   ✅ Created call: ${callData.user.name} → ${callData.agent.name} (${callData.durationSeconds}s, ₹${callData.totalCharge})`);
  }
  console.log('');

  // ==================== CALL RATINGS ====================
  console.log('⭐ Creating call ratings...');

  const ratings = [
    {
      call: createdCalls[0],
      user: createdUsers[0],
      agent: createdAgents[0],
      rating: 5,
      review: 'Amazing conversation! Anjali is very friendly and understanding.',
      tags: ['friendly', 'good-listener', 'helpful'],
    },
    {
      call: createdCalls[1],
      user: createdUsers[1],
      agent: createdAgents[1],
      rating: 5,
      review: 'Sneha really helped me with my stress. Highly recommend!',
      tags: ['professional', 'helpful', 'calming'],
    },
    {
      call: createdCalls[2],
      user: createdUsers[2],
      agent: createdAgents[3],
      rating: 4,
      review: 'Great advice on meditation techniques. Very knowledgeable.',
      tags: ['knowledgeable', 'spiritual', 'patient'],
    },
  ];

  for (const ratingData of ratings) {
    const rating = ratingRepo.create({
      callId: ratingData.call.id,
      userId: ratingData.user.id,
      agentId: ratingData.agent.id,
      rating: ratingData.rating,
      review: ratingData.review,
      tags: ratingData.tags,
    });
    await ratingRepo.save(rating);
    console.log(`   ✅ Created rating: ${ratingData.rating}⭐ for ${ratingData.agent.name}`);
  }
  console.log('');

  console.log('✅ Database seeding completed successfully!\n');
  console.log('📊 Summary:');
  console.log(`   • ${createdUsers.length} Users created`);
  console.log(`   • ${createdAgents.length} Agents created`);
  console.log(`   • ${createdUserWallets.length} User wallets with balances`);
  console.log(`   • ${createdCalls.length} Sample calls`);
  console.log(`   • ${ratings.length} Call ratings`);
  console.log(`   • 1 Admin user (admin@lonelyapp.local / admin123)`);
  console.log('');
}
