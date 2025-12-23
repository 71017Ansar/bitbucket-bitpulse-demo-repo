import axios, { AxiosInstance } from 'axios';
import config from '../config/environment';
import logger from '../utils/logger';
import cache from '../utils/cache';
import { AppError } from '../middleware/errorHandler.middleware';

const BITBUCKET_API_BASE = 'https://api.bitbucket.org/2.0';

export interface BitbucketPipeline {
    uuid: string;
    build_number: number;
    state: {
        name: 'COMPLETED' | 'FAILED' | 'IN_PROGRESS' | 'STOPPED';
        result?: {
            name: 'SUCCESSFUL' | 'FAILED' | 'STOPPED';
        };
    };
    created_on: string;
    duration_in_seconds: number;
}

export interface TestFailure {
    name: string;
    message: string;
    duration?: number;
}

class BitbucketService {
    private client: AxiosInstance | null = null;

    constructor() {
        this.initializeClient();
    }

    private initializeClient(): void {
        const { username, appPassword, workspace, repoSlug } = config.bitbucket;

        if (!username || !appPassword) {
            logger.warn('Bitbucket credentials not configured');
            return;
        }

        this.client = axios.create({
            baseURL: BITBUCKET_API_BASE,
            headers: {
                'Authorization': `Basic ${Buffer.from(`${username}:${appPassword}`).toString('base64')}`,
                'Accept': 'application/json',
            },
            timeout: 10000,
        });

        logger.info('✅ Bitbucket client initialized');
    }

    async fetchRecentPipelines(count: number = 10): Promise<BitbucketPipeline[]> {
        if (!this.client) {
            throw new AppError('Bitbucket client not initialized', 503, 'BITBUCKET_NOT_CONFIGURED');
        }

        const { workspace, repoSlug } = config.bitbucket;
        const cacheKey = `bitbucket:pipelines:${workspace}:${repoSlug}:${count}`;

        //Check cache
        const cachedData = cache.get<BitbucketPipeline[]>(cacheKey);
        if (cachedData) {
            logger.debug('Returning cached pipelines');
            return cachedData;
        }

        try {
            logger.info(`Fetching ${count} recent pipelines from Bitbucket`);
            const response = await this.client.get(
                `/repositories/${workspace}/${repoSlug}/pipelines/`,
                {
                    params: {
                        sort: '-created_on',
                        pagelen: count,
                    },
                }
            );

            const pipelines = response.data.values || [];
            cache.set(cacheKey, pipelines, 300); // Cache for 5 minutes
            logger.info(`✅ Fetched ${pipelines.length} pipelines`);
            return pipelines;
        } catch (error: any) {
            logger.error('Failed to fetch pipelines from Bitbucket:', error.message);
            throw new AppError(
                'Failed to fetch pipelines from Bitbucket',
                error.response?.status || 500,
                'BITBUCKET_FETCH_ERROR'
            );
        }
    }

    async fetchTestFailuresForPipeline(pipelineUuid: string): Promise<TestFailure[]> {
        if (!this.client) {
            throw new AppError('Bitbucket client not initialized', 503, 'BITBUCKET_NOT_CONFIGURED');
        }

        const { workspace, repoSlug } = config.bitbucket;
        const cacheKey = `bitbucket:failures:${pipelineUuid}`;

        const cachedData = cache.get<TestFailure[]>(cacheKey);
        if (cachedData) {
            return cachedData;
        }

        try {
            const stepsResponse = await this.client.get(
                `/repositories/${workspace}/${repoSlug}/pipelines/${pipelineUuid}/steps/`
            );

            const failedSteps = stepsResponse.data.values.filter(
                (step: any) => step.state?.result?.name === 'FAILED'
            );

            const allFailures: TestFailure[] = [];

            for (const step of failedSteps) {
                try {
                    const reportResponse = await this.client.get(
                        `/repositories/${workspace}/${repoSlug}/pipelines/${pipelineUuid}/steps/${step.uuid}/test_reports`
                    );

                    const reports = reportResponse.data.values || [];
                    for (const report of reports) {
                        if (report.result === 'FAILED') {
                            allFailures.push({
                                name: report.title,
                                message: 'Test suite failed',
                                duration: report.duration_in_ms,
                            });
                        }
                    }
                } catch (err) {
                    logger.debug(`No test report for step ${step.uuid}`);
                }
            }

            cache.set(cacheKey, allFailures, 600); // Cache for 10 minutes
            return allFailures;
        } catch (error: any) {
            logger.error('Failed to fetch test failures:', error.message);
            throw new AppError(
                'Failed to fetch test failures',
                error.response?.status || 500,
                'BITBUCKET_TEST_FAILURE_ERROR'
            );
        }
    }

    calculatePipelineHealth(pipelines: BitbucketPipeline[]): number {
        if (pipelines.length === 0) return 100;

        let successCount = 0;
        let consecutiveFailures = 0;
        let isHeadFailed = false;

        pipelines.forEach((p, index) => {
            const isSuccess = p.state?.result?.name === 'SUCCESSFUL';
            if (isSuccess) {
                successCount++;
            } else {
                if (index === 0) isHeadFailed = true;
                if (isHeadFailed && !isSuccess) consecutiveFailures++;
            }
        });

        const baseRate = (successCount / pipelines.length) * 100;
        const penalty = consecutiveFailures * 10;

        return Math.max(0, Math.round(baseRate - penalty));
    }
}

export default new BitbucketService();
