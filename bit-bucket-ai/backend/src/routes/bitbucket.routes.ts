import { Router, Request, Response, NextFunction } from 'express';
import bitbucketService from '../services/bitbucket.service';
import aiService from '../services/ai.service';
import logger from '../utils/logger';
import { query, param } from 'express-validator';
import { validate } from '../middleware/validation.middleware';

const router = Router();

/**
 * GET /api/bitbucket/pipelines
 * Fetch recent pipelines from Bitbucket
 */
router.get(
    '/pipelines',
    validate([
        query('count').optional().isInt({ min: 1, max: 100 }).toInt(),
    ]),
    async (req: Request, res: Response, next: NextFunction) => {
        try {
            const count = parseInt(req.query.count as string) || 10;
            const pipelines = await bitbucketService.fetchRecentPipelines(count);

            res.json({
                success: true,
                data: pipelines,
                count: pipelines.length,
            });
        } catch (error) {
            next(error);
        }
    }
);

/**
 * GET /api/bitbucket/pipelines/:uuid/failures
 * Fetch test failures for a specific pipeline
 */
router.get(
    '/pipelines/:uuid/failures',
    validate([
        param('uuid').isString().notEmpty(),
    ]),
    async (req: Request, res: Response, next: NextFunction) => {
        try {
            const { uuid } = req.params;
            const failures = await bitbucketService.fetchTestFailuresForPipeline(uuid);

            res.json({
                success: true,
                data: failures,
                count: failures.length,
            });
        } catch (error) {
            next(error);
        }
    }
);

/**
 * GET /api/bitbucket/health
 * Calculate pipeline health score
 */
router.get(
    '/health',
    validate([
        query('count').optional().isInt({ min: 1, max: 100 }).toInt(),
    ]),
    async (req: Request, res: Response, next: NextFunction) => {
        try {
            const count = parseInt(req.query.count as string) || 10;
            const pipelines = await bitbucket Service.fetchRecentPipelines(count);
            const healthScore = bitbucketService.calculatePipelineHealth(pipelines);

            const status =
                healthScore >= 70 ? 'healthy' : healthScore >= 30 ? 'warning' : 'risk';

            res.json({
                success: true,
                data: {
                    score: healthScore,
                    status,
                    pipelinesAnalyzed: pipelines.length,
                    trend: pipelines.slice(0, 6).map(p => ({
                        buildNumber: p.build_number,
                        duration: p.duration_in_seconds,
                    })),
                },
            });
        } catch (error) {
            next(error);
        }
    }
);

/**
 * GET /api/bitbucket/dashboard
 * Get comprehensive dashboard metrics
 */
router.get('/dashboard', async (req: Request, res: Response, next: NextFunction) => {
    try {
        logger.info('Fetching dashboard metrics from Bitbucket');

        const pipelines = await bitbucketService.fetchRecentPipelines(10);
        const healthScore = bitbucketService.calculatePipelineHealth(pipelines);

        // Fetch failures from recent failed pipelines
        const recentFailures = pipelines.filter(
            p => p.state?.result?.name === 'FAILED'
        ).slice(0, 3);

        let aggregatedFailures: any[] = [];
        for (const pipeline of recentFailures) {
            const failures = await bitbucketService.fetchTestFailuresForPipeline(pipeline.uuid);
            aggregatedFailures = [...aggregatedFailures, ...failures];
        }

        // Deduplicate and analyze with AI
        const uniqueMap = new Map<string, { count: number; message: string }>();
        aggregatedFailures.forEach(f => {
            const current = uniqueMap.get(f.name) || { count: 0, message: f.message };
            uniqueMap.set(f.name, { count: current.count + 1, message: f.message });
        });

        const analyzedFailures = await Promise.all(
            Array.from(uniqueMap.entries()).map(async ([name, data]) => {
                // Mock historical data for now
                const mockHistory = Array(10).fill(0).map(() => Math.random() > 0.5 ? 1 : 0);
                const analysis = await aiService.analyzeTestFailure(data.message, name, mockHistory);

                return {
                    id: name,
                    name,
                    failureRate: analysis.failureProbability,
                    lastRun: 'Recently',
                    suggestion: analysis.suggestion,
                    severity: analysis.failureProbability > 70 ? 'high' as const : 'medium' as const,
                    rootCause: analysis.rootCauseCategory,
                    isFlaky: analysis.isFlaky,
                    confidence: analysis.confidence,
                };
            })
        );

        const status = healthScore >= 70 ? 'healthy' : healthScore >= 30 ? 'warning' : 'risk';

        res.json({
            success: true,
            data: {
                pipelineHealth: {
                    status,
                    score: healthScore,
                    trend: pipelines.slice(0, 6).map(p => p.duration_in_seconds),
                    failedTestCount: analyzedFailures.length,
                },
                testFailures: analyzedFailures,
                riskScore: {
                    score: Math.min(analyzedFailures.reduce((sum, f) => sum + f.failureRate, 0) / Math.max(analyzedFailures.length, 1), 100),
                    trend: analyzedFailures.length > 5 ? 'up' as const : 'stable' as const,
                    expectedFailureRate: analyzedFailures.length > 0
                        ? analyzedFailures.reduce((sum, f) => sum + f.failureRate, 0) / analyzedFailures.length
                        : 0,
                },
            },
        });

        logger.info(`✅ Dashboard metrics generated (Health: ${healthScore}%)`);
    } catch (error) {
        next(error);
    }
});

export default router;
