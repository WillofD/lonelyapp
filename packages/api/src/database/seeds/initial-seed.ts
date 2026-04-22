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

  // ── Idempotency: wipe agents + related data so re-runs are safe ──
  console.log('🧹 Clearing existing seed data...');
  await ratingRepo.delete({});
  await callRepo.delete({});
  await transactionRepo.delete({});
  await walletRepo.delete({});
  await agentRepo.delete({});
  await userRepo.delete({});
  await adminRepo.delete({});
  console.log('   ✅ Cleared\n');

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
      status: AgentStatus.ACTIVE,
      rating: 4.9,
      totalCalls: 500,
      totalMinutes: 15000,
      languages: ['en', 'hi', 'pa'],
      specialties: ['meditation', 'spirituality', 'wellness'],
      isVerified: true,
    },
    // ── Hindi companions ──
    {
      phone: '+919876500005',
      name: 'Kavita Gupta',
      email: 'kavita.agent@lonelyapp.com',
      bio: 'Life coach and motivational speaker. Loves helping people find their path.',
      gender: Gender.FEMALE,
      age: 27,
      status: AgentStatus.ACTIVE,
      rating: 4.6,
      totalCalls: 200,
      totalMinutes: 6000,
      languages: ['hi', 'en'],
      specialties: ['motivation', 'relationships', 'career'],
      isVerified: true,
    },
    {
      phone: '+919876500006',
      name: 'Deepak Joshi',
      email: 'deepak.agent@lonelyapp.com',
      bio: 'Passionate about conversations on life, philosophy and happiness.',
      gender: Gender.MALE,
      age: 33,
      status: AgentStatus.ACTIVE,
      rating: 4.4,
      totalCalls: 120,
      totalMinutes: 3600,
      languages: ['hi', 'en'],
      specialties: ['philosophy', 'casual-talk', 'motivation'],
      isVerified: true,
    },
    {
      phone: '+919876500007',
      name: 'Sunita Rani',
      email: 'sunita.agent@lonelyapp.com',
      bio: 'Warm and caring listener. Here to make your day brighter.',
      gender: Gender.FEMALE,
      age: 24,
      status: AgentStatus.ACTIVE,
      rating: 4.3,
      totalCalls: 75,
      totalMinutes: 2250,
      languages: ['hi'],
      specialties: ['casual-talk', 'emotional-support'],
      isVerified: false,
    },
    // ── English companions ──
    {
      phone: '+919876500008',
      name: 'Aisha Khan',
      email: 'aisha.agent@lonelyapp.com',
      bio: 'Multilingual companion with a warm heart. Expert in stress management.',
      gender: Gender.FEMALE,
      age: 29,
      status: AgentStatus.ACTIVE,
      rating: 4.7,
      totalCalls: 280,
      totalMinutes: 8400,
      languages: ['en', 'hi'],
      specialties: ['stress-relief', 'mental-health', 'casual-talk'],
      isVerified: true,
    },
    {
      phone: '+919876500009',
      name: 'Vikram Nair',
      email: 'vikram.agent@lonelyapp.com',
      bio: 'Sports enthusiast and life coach. Great at boosting confidence.',
      gender: Gender.MALE,
      age: 31,
      status: AgentStatus.ACTIVE,
      rating: 4.5,
      totalCalls: 160,
      totalMinutes: 4800,
      languages: ['en', 'ml'],
      specialties: ['fitness', 'confidence', 'motivation'],
      isVerified: true,
    },
    {
      phone: '+919876500010',
      name: 'Riya Sharma',
      email: 'riya.agent@lonelyapp.com',
      bio: 'Psychology student turned companion. Empathetic and non-judgmental listener.',
      gender: Gender.FEMALE,
      age: 23,
      status: AgentStatus.ACTIVE,
      rating: 4.6,
      totalCalls: 95,
      totalMinutes: 2850,
      languages: ['en'],
      specialties: ['emotional-support', 'mental-health', 'casual-talk'],
      isVerified: false,
    },
    // ── Telugu companions ──
    {
      phone: '+919876500011',
      name: 'Padma Devi',
      email: 'padma.agent@lonelyapp.com',
      bio: 'Traditional values, modern mindset. Love talking about family and culture.',
      gender: Gender.FEMALE,
      age: 26,
      status: AgentStatus.ACTIVE,
      rating: 4.6,
      totalCalls: 190,
      totalMinutes: 5700,
      languages: ['te', 'hi'],
      specialties: ['family', 'culture', 'casual-talk'],
      isVerified: true,
    },
    {
      phone: '+919876500012',
      name: 'Srinivas Kumar',
      email: 'srinivas.agent@lonelyapp.com',
      bio: 'Tech professional who loves music and poetry. Great conversationalist.',
      gender: Gender.MALE,
      age: 28,
      status: AgentStatus.ACTIVE,
      rating: 4.3,
      totalCalls: 95,
      totalMinutes: 2850,
      languages: ['te', 'en'],
      specialties: ['music', 'technology', 'casual-talk'],
      isVerified: true,
    },
    {
      phone: '+919876500013',
      name: 'Lakshmi Rao',
      email: 'lakshmi.agent@lonelyapp.com',
      bio: 'Yoga instructor and wellness coach. Helping you find inner peace.',
      gender: Gender.FEMALE,
      age: 34,
      status: AgentStatus.ACTIVE,
      rating: 4.8,
      totalCalls: 410,
      totalMinutes: 12300,
      languages: ['te', 'ta', 'en'],
      specialties: ['yoga', 'wellness', 'meditation'],
      isVerified: true,
    },
    {
      phone: '+919876500014',
      name: 'Anand Reddy',
      email: 'anand.agent@lonelyapp.com',
      bio: 'Farmer turned entrepreneur. Talks about business, rural life and dreams.',
      gender: Gender.MALE,
      age: 35,
      status: AgentStatus.ACTIVE,
      rating: 4.2,
      totalCalls: 70,
      totalMinutes: 2100,
      languages: ['te'],
      specialties: ['business', 'casual-talk', 'motivation'],
      isVerified: false,
    },
    // ── Tamil companions ──
    {
      phone: '+919876500015',
      name: 'Meenakshi Sundar',
      email: 'meenakshi.agent@lonelyapp.com',
      bio: 'Literature lover and poet. Speak your heart out with me.',
      gender: Gender.FEMALE,
      age: 25,
      status: AgentStatus.ACTIVE,
      rating: 4.5,
      totalCalls: 145,
      totalMinutes: 4350,
      languages: ['ta', 'en'],
      specialties: ['literature', 'poetry', 'casual-talk'],
      isVerified: true,
    },
    {
      phone: '+919876500016',
      name: 'Karthik Mani',
      email: 'karthik.agent@lonelyapp.com',
      bio: 'Film buff and storyteller. Always have a great story to share.',
      gender: Gender.MALE,
      age: 30,
      status: AgentStatus.ACTIVE,
      rating: 4.2,
      totalCalls: 85,
      totalMinutes: 2550,
      languages: ['ta', 'en'],
      specialties: ['movies', 'storytelling', 'casual-talk'],
      isVerified: true,
    },
    {
      phone: '+919876500017',
      name: 'Nithya Priya',
      email: 'nithya.agent@lonelyapp.com',
      bio: 'Dance teacher and artist. Spreading joy through conversations.',
      gender: Gender.FEMALE,
      age: 23,
      status: AgentStatus.ACTIVE,
      rating: 4.4,
      totalCalls: 110,
      totalMinutes: 3300,
      languages: ['ta', 'te'],
      specialties: ['art', 'dance', 'emotional-support'],
      isVerified: false,
    },
    {
      phone: '+919876500018',
      name: 'Rajesh Kannan',
      email: 'rajesh.agent@lonelyapp.com',
      bio: 'Chef and food lover. Let us talk about culture, food and life.',
      gender: Gender.MALE,
      age: 29,
      status: AgentStatus.ACTIVE,
      rating: 4.5,
      totalCalls: 130,
      totalMinutes: 3900,
      languages: ['ta'],
      specialties: ['food', 'culture', 'casual-talk'],
      isVerified: true,
    },
    // ── Punjabi companions ──
    {
      phone: '+919876500019',
      name: 'Harpreet Kaur',
      email: 'harpreet.agent@lonelyapp.com',
      bio: 'Full of life and laughter. Your go-to companion for fun conversations.',
      gender: Gender.FEMALE,
      age: 26,
      status: AgentStatus.ACTIVE,
      rating: 4.7,
      totalCalls: 230,
      totalMinutes: 6900,
      languages: ['pa', 'hi', 'en'],
      specialties: ['casual-talk', 'humor', 'motivation'],
      isVerified: true,
    },
    {
      phone: '+919876500020',
      name: 'Gurpreet Singh',
      email: 'gurpreet.agent@lonelyapp.com',
      bio: 'Farmer turned entrepreneur. Talk about business, life and everything in between.',
      gender: Gender.MALE,
      age: 32,
      status: AgentStatus.ACTIVE,
      rating: 4.3,
      totalCalls: 130,
      totalMinutes: 3900,
      languages: ['pa', 'hi'],
      specialties: ['business', 'casual-talk', 'motivation'],
      isVerified: true,
    },
    {
      phone: '+919876500021',
      name: 'Simran Bedi',
      email: 'simran.agent@lonelyapp.com',
      bio: 'Music is my language. Certified in music therapy for your emotional wellness.',
      gender: Gender.FEMALE,
      age: 28,
      status: AgentStatus.ACTIVE,
      rating: 4.9,
      totalCalls: 350,
      totalMinutes: 10500,
      languages: ['pa', 'hi', 'en'],
      specialties: ['music', 'mental-health', 'emotional-support'],
      isVerified: true,
    },
    // ── Malayalam companions ──
    {
      phone: '+919876500022',
      name: 'Priya Menon',
      email: 'priya.menon.agent@lonelyapp.com',
      bio: 'Doctor and compassionate listener. Talk about health, life, or just vent.',
      gender: Gender.FEMALE,
      age: 31,
      status: AgentStatus.ACTIVE,
      rating: 4.8,
      totalCalls: 380,
      totalMinutes: 11400,
      languages: ['ml', 'en'],
      specialties: ['health', 'counseling', 'mental-health'],
      isVerified: true,
    },
    {
      phone: '+919876500023',
      name: 'Arjun Krishnan',
      email: 'arjun.agent@lonelyapp.com',
      bio: 'IT professional who values deep conversations about life and purpose.',
      gender: Gender.MALE,
      age: 27,
      status: AgentStatus.ACTIVE,
      rating: 4.4,
      totalCalls: 100,
      totalMinutes: 3000,
      languages: ['ml', 'en'],
      specialties: ['technology', 'philosophy', 'casual-talk'],
      isVerified: true,
    },
    {
      phone: '+919876500024',
      name: 'Divya Nambiar',
      email: 'divya.agent@lonelyapp.com',
      bio: 'Creative writer and storyteller. Let me paint a picture with words.',
      gender: Gender.FEMALE,
      age: 24,
      status: AgentStatus.ACTIVE,
      rating: 4.5,
      totalCalls: 140,
      totalMinutes: 4200,
      languages: ['ml', 'ta', 'en'],
      specialties: ['storytelling', 'literature', 'casual-talk'],
      isVerified: false,
    },
    // ── Kannada companions ──
    {
      phone: '+919876500025',
      name: 'Kaveri Gowda',
      email: 'kaveri.agent@lonelyapp.com',
      bio: 'Teacher by profession, friend by heart. Let us have meaningful conversations.',
      gender: Gender.FEMALE,
      age: 29,
      status: AgentStatus.ACTIVE,
      rating: 4.6,
      totalCalls: 210,
      totalMinutes: 6300,
      languages: ['kn', 'en', 'hi'],
      specialties: ['education', 'motivation', 'casual-talk'],
      isVerified: true,
    },
    {
      phone: '+919876500026',
      name: 'Ramesh Hegde',
      email: 'ramesh.agent@lonelyapp.com',
      bio: 'Retired army officer. Disciplined but warm. Great at life advice.',
      gender: Gender.MALE,
      age: 45,
      status: AgentStatus.ACTIVE,
      rating: 4.7,
      totalCalls: 290,
      totalMinutes: 8700,
      languages: ['kn', 'hi', 'en'],
      specialties: ['leadership', 'motivation', 'career'],
      isVerified: true,
    },
    {
      phone: '+919876500027',
      name: 'Sowmya Rao',
      email: 'sowmya.agent@lonelyapp.com',
      bio: 'Nutritionist and wellness enthusiast. Talking about health, food and happy living.',
      gender: Gender.FEMALE,
      age: 26,
      status: AgentStatus.ACTIVE,
      rating: 4.4,
      totalCalls: 115,
      totalMinutes: 3450,
      languages: ['kn', 'te', 'en'],
      specialties: ['nutrition', 'wellness', 'casual-talk'],
      isVerified: true,
    },
    {
      phone: '+919876500028',
      name: 'Suresh Patil',
      email: 'suresh.agent@lonelyapp.com',
      bio: 'Social worker and community leader. Here to listen and support.',
      gender: Gender.MALE,
      age: 38,
      status: AgentStatus.ACTIVE,
      rating: 4.5,
      totalCalls: 175,
      totalMinutes: 5250,
      languages: ['kn', 'mr'],
      specialties: ['social-issues', 'emotional-support', 'motivation'],
      isVerified: true,
    },
    // ── Marathi companions ──
    {
      phone: '+919876500029',
      name: 'Pooja Deshmukh',
      email: 'pooja.agent@lonelyapp.com',
      bio: 'Theatre artist and drama enthusiast. Life is a stage — let us talk about it.',
      gender: Gender.FEMALE,
      age: 27,
      status: AgentStatus.ACTIVE,
      rating: 4.6,
      totalCalls: 185,
      totalMinutes: 5550,
      languages: ['mr', 'hi', 'en'],
      specialties: ['arts', 'casual-talk', 'emotional-support'],
      isVerified: true,
    },
    {
      phone: '+919876500030',
      name: 'Rahul Kulkarni',
      email: 'rahul.agent@lonelyapp.com',
      bio: 'Engineer and nature lover. Talk tech, treks, or just life.',
      gender: Gender.MALE,
      age: 30,
      status: AgentStatus.ACTIVE,
      rating: 4.3,
      totalCalls: 90,
      totalMinutes: 2700,
      languages: ['mr', 'hi', 'en'],
      specialties: ['technology', 'travel', 'casual-talk'],
      isVerified: true,
    },
    {
      phone: '+919876500031',
      name: 'Snehal Joshi',
      email: 'snehal.agent@lonelyapp.com',
      bio: 'Homemaker, mother, and thoughtful listener. A conversation that feels like home.',
      gender: Gender.FEMALE,
      age: 36,
      status: AgentStatus.ACTIVE,
      rating: 4.8,
      totalCalls: 320,
      totalMinutes: 9600,
      languages: ['mr', 'hi'],
      specialties: ['family', 'relationships', 'emotional-support'],
      isVerified: true,
    },
    // ── Kannada companions ── (extra, broader language coverage)
    {
      phone: '+919876500032',
      name: 'Ananya Bhat',
      email: 'ananya.agent@lonelyapp.com',
      bio: 'Classical music enthusiast and Carnatic vocalist. Loves deep soulful conversations.',
      gender: Gender.FEMALE,
      age: 25,
      status: AgentStatus.ACTIVE,
      rating: 4.6,
      totalCalls: 160,
      totalMinutes: 4800,
      languages: ['kn', 'en', 'ta'],
      specialties: ['music', 'arts', 'casual-talk'],
      isVerified: true,
    },
    // ── Bengali companions ──
    {
      phone: '+919876500033',
      name: 'Rina Chatterjee',
      email: 'rina.agent@lonelyapp.com',
      bio: 'Literature and poetry lover. Deep conversations about life, art, and the soul.',
      gender: Gender.FEMALE,
      age: 27,
      status: AgentStatus.ACTIVE,
      rating: 4.7,
      totalCalls: 210,
      totalMinutes: 6300,
      languages: ['bn', 'en', 'hi'],
      specialties: ['literature', 'poetry', 'emotional-support'],
      isVerified: true,
    },
    {
      phone: '+919876500034',
      name: 'Aritra Sen',
      email: 'aritra.agent@lonelyapp.com',
      bio: 'Filmmaker and storyteller. Let me take you on a journey through words.',
      gender: Gender.MALE,
      age: 31,
      status: AgentStatus.ACTIVE,
      rating: 4.4,
      totalCalls: 115,
      totalMinutes: 3450,
      languages: ['bn', 'en'],
      specialties: ['movies', 'storytelling', 'philosophy'],
      isVerified: true,
    },
    {
      phone: '+919876500035',
      name: 'Priyanka Bose',
      email: 'priyanka.agent@lonelyapp.com',
      bio: 'Yoga teacher and mindfulness coach. Helping you find calm in the chaos.',
      gender: Gender.FEMALE,
      age: 29,
      status: AgentStatus.ACTIVE,
      rating: 4.8,
      totalCalls: 290,
      totalMinutes: 8700,
      languages: ['bn', 'hi', 'en'],
      specialties: ['yoga', 'meditation', 'mental-health'],
      isVerified: true,
    },
    {
      phone: '+919876500036',
      name: 'Sourav Das',
      email: 'sourav.agent@lonelyapp.com',
      bio: 'Cricket lover, sports analyst. Great for sports talk and general life chats.',
      gender: Gender.MALE,
      age: 28,
      status: AgentStatus.ACTIVE,
      rating: 4.3,
      totalCalls: 95,
      totalMinutes: 2850,
      languages: ['bn', 'hi'],
      specialties: ['sports', 'casual-talk', 'motivation'],
      isVerified: false,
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

  for (const agent of createdAgents) {
    const totalEarned = Math.round(agent.totalMinutes * 0.5); // ₹0.5/min as earnings
    const wallet = walletRepo.create({
      type: WalletType.AGENT,
      agentId: agent.id,
      balance: totalEarned,
      totalDeposits: 0,
      totalWithdrawals: 0,
      totalSpent: 0,
      totalEarned,
    });
    await walletRepo.save(wallet);
    console.log(`   ✅ Created wallet for ${agent.name}: ₹${totalEarned} earned`);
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
  console.log(`   • ${createdAgents.length} Agent wallets`);
  console.log(`   • ${createdCalls.length} Sample calls`);
  console.log(`   • ${ratings.length} Call ratings`);
  console.log(`   • 1 Admin user (admin@lonelyapp.local / admin123)`);
  console.log('');
}
