import { AppDataSource } from '../data-source';
import { runInitialSeed } from './initial-seed';

async function runSeeds() {
  console.log('🚀 Initializing database connection...\n');

  try {
    // Initialize the data source
    await AppDataSource.initialize();
    console.log('✅ Database connection established\n');

    // Run the initial seed
    await runInitialSeed(AppDataSource);

    console.log('🎉 All seeds completed successfully!');
    console.log('\n📝 You can now:');
    console.log('   • Login to Supabase and view the data');
    console.log('   • Start the API server: npm run dev');
    console.log('   • Test authentication with: +919876543210');
    console.log('   • Login to admin panel: admin@lonelyapp.local / admin123');
    console.log('');
  } catch (error) {
    console.error('❌ Error running seeds:', error);
    process.exit(1);
  } finally {
    // Close the connection
    await AppDataSource.destroy();
    console.log('✅ Database connection closed');
  }
}

// Run the seeds
runSeeds();
