import axios, { AxiosInstance } from 'axios';
import config from '../config/environment';
import logger from '../utils/logger';
import cache from '../utils/cache';
import { AppError } from '../middleware/errorHandler.middleware';

export interface JiraIssue {
    id: string;
    key: string;
    self: string;
    fields: {
        summary: string;
        description: any;
        status: {
            name: string;
        };
        priority?: {
            name: string;
        };
    };
}

export interface TestFailure {
    id: string;
    name: string;
    failureRate: number;
    lastRun: string;
    suggestion: string;
    severity: 'high' | 'medium' | 'low';
}

class JiraService {
    private client: AxiosInstance | null = null;
    private baseUrl: string;

    constructor() {
        this.baseUrl = `https://${config.jira.domain}`;
        this.initializeClient();
    }

    private initializeClient(): void {
        const { email, apiToken } = config.jira;

        if (!email || !apiToken) {
            logger.warn('Jira credentials not configured');
            return;
        }

        this.client = axios.create({
            baseURL: `${this.baseUrl}/rest/api/3`,
            headers: {
                'Authorization': `Basic ${Buffer.from(`${email}:${apiToken}`).toString('base64')}`,
                'Accept': 'application/json',
                'Content-Type': 'application/json',
            },
            timeout: 10000,
        });

        logger.info('✅ Jira client initialized');
    }

    async findIssueBySummary(testName: string): Promise<JiraIssue | null> {
        if (!this.client) {
            throw new AppError('Jira client not initialized', 503, 'JIRA_NOT_CONFIGURED');
        }

        const jql = `project = "${config.jira.projectKey}" AND issuetype = "Bug" AND status != "Done" AND summary ~ "${testName}"`;
        const cacheKey = `jira:search:${Buffer.from(jql).toString('base64').substring(0, 50)}`;

        // Check cache
        const cachedResult = cache.get<JiraIssue>(cacheKey);
        if (cachedResult) {
            logger.debug('Returning cached Jira issue search');
            return cachedResult;
        }

        try {
            logger.info(`Searching for existing Jira issue: ${testName}`);

            const response = await this.client.get('/search', {
                params: {
                    jql,
                    maxResults: 1,
                },
            });

            if (response.data.issues && response.data.issues.length > 0) {
                const issue = response.data.issues[0];
                cache.set(cacheKey, issue, 600); // Cache for 10 minutes
                logger.info(`✅ Found existing issue: ${issue.key}`);
                return issue;
            }

            cache.set(cacheKey, null, 300);
            return null;
        } catch (error: any) {
            logger.error('Failed to search Jira issues:', error.message);
            throw new AppError(
                'Failed to search Jira issues',
                error.response?.status || 500,
                'JIRA_SEARCH_ERROR'
            );
        }
    }

    async createIssue(failure: TestFailure): Promise<JiraIssue> {
        if (!this.client) {
            throw new AppError('Jira client not initialized', 503, 'JIRA_NOT_CONFIGURED');
        }

        try {
            logger.info(`Creating Jira issue for: ${failure.name}`);

            const payload = {
                fields: {
                    project: {
                        key: config.jira.projectKey,
                    },
                    summary: `[Automated] Test Failure: ${failure.name}`,
                    description: {
                        type: 'doc',
                        version: 1,
                        content: [
                            {
                                type: 'paragraph',
                                content: [
                                    {
                                        type: 'text',
                                        text: `Test ${failure.name} failed with a rate of ${failure.failureRate}%.`,
                                    },
                                ],
                            },
                            {
                                type: 'paragraph',
                                content: [
                                    {
                                        type: 'text',
                                        text: 'AI Suggestion: ',
                                        marks: [{ type: 'strong' }],
                                    },
                                    {
                                        type: 'text',
                                        text: failure.suggestion,
                                    },
                                ],
                            },
                            {
                                type: 'paragraph',
                                content: [
                                    {
                                        type: 'text',
                                        text: `Last Run: ${failure.lastRun}`,
                                    },
                                ],
                            },
                        ],
                    },
                    issuetype: {
                        name: 'Bug',
                    },
                    priority: {
                        name: failure.severity === 'high' ? 'High' : 'Medium',
                    },
                },
            };

            const response = await this.client.post('/issue', payload);

            logger.info(`✅ Jira issue created: ${response.data.key}`);
            return response.data;
        } catch (error: any) {
            logger.error('Failed to create Jira issue:', error.response?.data || error.message);
            throw new AppError(
                'Failed to create Jira issue',
                error.response?.status || 500,
                'JIRA_CREATE_ERROR'
            );
        }
    }

    async manageTestFailureIssue(
        failure: TestFailure
    ): Promise<{ issue: JiraIssue; isNew: boolean }> {
        // 1. Check if issue exists
        const existingIssue = await this.findIssueBySummary(failure.name);

        if (existingIssue) {
            logger.info(`Issue already exists: ${existingIssue.key}`);
            return { issue: existingIssue, isNew: false };
        }

        // 2. Create new issue
        const newIssue = await this.createIssue(failure);
        return { issue: newIssue, isNew: true };
    }

    async getIssue(issueKey: string): Promise<JiraIssue> {
        if (!this.client) {
            throw new AppError('Jira client not initialized', 503, 'JIRA_NOT_CONFIGURED');
        }

        const cacheKey = `jira:issue:${issueKey}`;
        const cachedIssue = cache.get<JiraIssue>(cacheKey);

        if (cachedIssue) {
            return cachedIssue;
        }

        try {
            const response = await this.client.get(`/issue/${issueKey}`);
            cache.set(cacheKey, response.data, 600);
            return response.data;
        } catch (error: any) {
            logger.error(`Failed to get Jira issue ${issueKey}:`, error.message);
            throw new AppError(
                'Failed to get Jira issue',
                error.response?.status || 500,
                'JIRA_GET_ERROR'
            );
        }
    }
}

export default new JiraService();
