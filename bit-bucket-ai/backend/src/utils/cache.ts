import NodeCache from 'node-cache';
import config from '../config/environment';
import logger from './logger';

class CacheManager {
    private cache: NodeCache;

    constructor() {
        this.cache = new NodeCache({
            stdTTL: config.cache.ttl,
            checkperiod: 120,
            useClones: false,
        });

        this.cache.on('set', (key, value) => {
            logger.debug(`Cache SET: ${key}`);
        });

        this.cache.on('expired', (key, value) => {
            logger.debug(`Cache EXPIRED: ${key}`);
        });
    }

    get<T>(key: string): T | undefined {
        const value = this.cache.get<T>(key);
        if (value) {
            logger.debug(`Cache HIT: ${key}`);
        } else {
            logger.debug(`Cache MISS: ${key}`);
        }
        return value;
    }

    set<T>(key: string, value: T, ttl?: number): boolean {
        return this.cache.set(key, value, ttl || config.cache.ttl);
    }

    del(key: string): number {
        return this.cache.del(key);
    }

    flush(): void {
        this.cache.flushAll();
        logger.info('Cache flushed');
    }

    getStats() {
        return this.cache.getStats();
    }
}

export default new CacheManager();
