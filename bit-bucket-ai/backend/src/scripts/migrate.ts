import { testConnection } from '../config/database';
import logger from '../utils/logger';
import { syncAllModels } from '../models';

/**
 * Database migration script
 * Run with: npm run migrate
 */
const runMigrations = async () => {
    try {
        logger.info('🔄 Starting database migration...');

        // Test connection
        const connected = await testConnection();
        if (!connected) {
            logger.error('❌ Database connection failed. Aborting migration.');
            process.exit(1);
        }

        // Sync all models
        logger.info('📦 Syncing database models...');
        await syncAllModels(false); // Set to true to drop and recreate tables

        logger.info('✅ Database migration completed successfully!');
        logger.info('\nTables created:');
        logger.info('  - pipelines');
        logger.info('  - test_failures');
        logger.info('  - ai_analyses');
        logger.info('  - pipeline_metrics');

        process.exit(0);
    } catch (error) {
        logger.error('❌ Migration failed:', error);
        process.exit(1);
    }
};

runMigrations();
