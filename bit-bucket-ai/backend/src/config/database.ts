import { Sequelize } from 'sequelize';
import config from './environment';
import logger from '../utils/logger';

const sequelize = new Sequelize({
    database: config.database.name,
    username: config.database.user,
    password: config.database.password,
    host: config.database.host,
    port: config.database.port,
    dialect: 'postgres',
    logging: (msg) => logger.debug(msg),
    pool: {
        max: 10,
        min: 0,
        acquire: 30000,
        idle: 10000,
    },
});

export const testConnection = async (): Promise<boolean> => {
    try {
        await sequelize.authenticate();
        logger.info('✅ Database connection established successfully');
        return true;
    } catch (error) {
        logger.error('❌ Unable to connect to database:', error);
        return false;
    }
};

export const syncDatabase = async (force: boolean = false): Promise<void> => {
    try {
        await sequelize.sync({ force });
        logger.info(`✅ Database synchronized ${force ? '(forced)' : ''}`);
    } catch (error) {
        logger.error('❌ Database sync failed:', error);
        throw error;
    }
};

export default sequelize;
