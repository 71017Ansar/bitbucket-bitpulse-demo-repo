import { Router, Request, Response, NextFunction } from 'express';
import jiraService from '../services/jira.service';
import logger from '../utils/logger';
import { body, param } from 'express-validator';
import { validate } from '../middleware/validation.middleware';

const router = Router();

/**
 * POST /api/jira/issue
 * Create or find existing Jira issue for test failure
 */
router.post(
    '/issue',
    validate([
        body('name').isString().notEmpty(),
        body('failureRate').isNumeric(),
        body('suggestion').isString().notEmpty(),
        body('severity').isIn(['high', 'medium', 'low']),
        body('lastRun').isString().optional(),
    ]),
    async (req: Request, res: Response, next: NextFunction) => {
        try {
            const testFailure = {
                id: req.body.id || req.body.name,
                name: req.body.name,
                failureRate: parseFloat(req.body.failureRate),
                lastRun: req.body.lastRun || 'Recently',
                suggestion: req.body.suggestion,
                severity: req.body.severity as 'high' | 'medium' | 'low',
            };

            logger.info(`Managing Jira issue for test: ${testFailure.name}`);

            const result = await jiraService.manageTestFailureIssue(testFailure);

            res.json({
                success: true,
                data: {
                    issue: {
                        key: result.issue.key,
                        id: result.issue.id,
                        summary: result.issue.fields.summary,
                        status: result.issue.fields.status.name,
                        url: result.issue.self,
                    },
                    isNew: result.isNew,
                },
                message: result.isNew
                    ? `Created new Jira issue: ${result.issue.key}`
                    : `Found existing issue: ${result.issue.key}`,
            });
        } catch (error) {
            next(error);
        }
    }
);

/**
 * GET /api/jira/issue/:key
 * Get Jira issue by key
 */
router.get(
    '/issue/:key',
    validate([param('key').isString().notEmpty()]),
    async (req: Request, res: Response, next: NextFunction) => {
        try {
            const { key } = req.params;
            const issue = await jiraService.getIssue(key);

            res.json({
                success: true,
                data: {
                    key: issue.key,
                    id: issue.id,
                    summary: issue.fields.summary,
                    description: issue.fields.description,
                    status: issue.fields.status.name,
                    priority: issue.fields.priority?.name,
                    url: issue.self,
                },
            });
        } catch (error) {
            next(error);
        }
    }
);

/**
 * POST /api/jira/search
 * Search for Jira issues by test name
 */
router.post(
    '/search',
    validate([body('testName').isString().notEmpty()]),
    async (req: Request, res: Response, next: NextFunction) => {
        try {
            const { testName } = req.body;
            const issue = await jiraService.findIssueBySummary(testName);

            if (!issue) {
                res.json({
                    success: true,
                    data: null,
                    message: 'No existing issue found',
                });
                return;
            }

            res.json({
                success: true,
                data: {
                    key: issue.key,
                    id: issue.id,
                    summary: issue.fields.summary,
                    status: issue.fields.status.name,
                    url: issue.self,
                },
            });
        } catch (error) {
            next(error);
        }
    }
);

export default router;
