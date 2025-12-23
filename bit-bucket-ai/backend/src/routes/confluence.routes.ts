import { Router, Request, Response, NextFunction } from 'express';
import confluenceService from '../services/confluence.service';
import logger from '../utils/logger';
import { body, param } from 'express-validator';
import { validate } from '../middleware/validation.middleware';

const router = Router();

/**
 * POST /api/confluence/report
 * Publish dashboard report to Confluence
 */
router.post(
    '/report',
    validate([
        body('pipelineHealth').isObject(),
        body('testFailures').isArray(),
        body('riskScore').isObject(),
    ]),
    async (req: Request, res: Response, next: NextFunction) => {
        try {
            const dashboardData = req.body;

            logger.info('Publishing Confluence report');

            const result = await confluenceService.publishReport(dashboardData);

            res.json({
                success: true,
                data: result,
                message: 'Report published to Confluence successfully',
            });
        } catch (error) {
            next(error);
        }
    }
);

/**
 * GET /api/confluence/page/:pageId
 * Get Confluence page by ID
 */
router.get(
    '/page/:pageId',
    validate([param('pageId').isString().notEmpty()]),
    async (req: Request, res: Response, next: NextFunction) => {
        try {
            const { pageId } = req.params;
            const page = await confluenceService.getPage(pageId);

            res.json({
                success: true,
                data: {
                    id: page.id,
                    title: page.title,
                    version: page.version.number,
                    content: page.body?.storage?.value,
                },
            });
        } catch (error) {
            next(error);
        }
    }
);

/**
 * PUT /api/confluence/page/:pageId
 * Update existing Confluence page with new dashboard data
 */
router.put(
    '/page/:pageId',
    validate([
        param('pageId').isString().notEmpty(),
        body('pipelineHealth').isObject(),
        body('testFailures').isArray(),
        body('riskScore').isObject(),
    ]),
    async (req: Request, res: Response, next: NextFunction) => {
        try {
            const { pageId } = req.params;
            const dashboardData = req.body;

            logger.info(`Updating Confluence page: ${pageId}`);

            const result = await confluenceService.updatePage(pageId, dashboardData);

            res.json({
                success: true,
                data: result,
                message: 'Confluence page updated successfully',
            });
        } catch (error) {
            next(error);
        }
    }
);

export default router;
