import sequelize, { syncDatabase } from '../config/database.js';

const migrate = async () => {
    try {
        console.log('🔄 Running database migrations...');

        // Sync all models (create tables)
        await syncDatabase(false);

        console.log('✅ Migrations completed successfully');
        process.exit(0);
    } catch (error) {
        console.error('❌ Migration failed:', error);
        process.exit(1);
    }
};

migrate();
