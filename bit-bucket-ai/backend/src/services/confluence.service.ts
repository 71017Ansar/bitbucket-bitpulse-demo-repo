import axios, { AxiosInstance } from 'axios';
import config from '../config/environment';
import logger from '../utils/logger';
import { AppError } from '../middleware/errorHandler.middleware';

export interface DashboardData {
    pipelineHealth: {
        status: 'healthy' | 'warning' | 'risk';
        score: number;
        trend: number[];
        failedTestCount: number;
    };
    testFailures: Array<{
        id: string;
        name: string;
        failureRate: number;
        lastRun: string;
        suggestion: string;
        severity: 'high' | 'medium' | 'low';
    }>;
    riskScore: {
        score: number;
        trend: 'up' | 'down' | 'stable';
        expectedFailureRate: number;
    };
}

class ConfluenceService {
    private client: AxiosInstance | null = null;
    private baseUrl: string;

    constructor() {
        this.baseUrl = `https://${config.confluence.domain}/wiki`;
        this.initializeClient();
    }

    private initializeClient(): void {
        const { domain } = config.confluence;
        const { email, apiToken } = config.jira; // Confluence uses same credentials

        if (!email || !apiToken || !domain) {
            logger.warn('Confluence credentials not configured');
            return;
        }

        this.client = axios.create({
            baseURL: `${this.baseUrl}/rest/api`,
            headers: {
                'Authorization': `Basic ${Buffer.from(`${email}:${apiToken}`).toString('base64')}`,
                'Accept': 'application/json',
                'Content-Type': 'application/json',
            },
            timeout: 15000,
        });

        logger.info('✅ Confluence client initialized');
    }

    private generateReportHtml(data: DashboardData): string {
        const isPostmortem = data.pipelineHealth.score < 80;
        const reportType = isPostmortem ? 'Postmortem Analysis' : 'Release Report';
        const color = isPostmortem ? '#ff5630' : '#36b37e';

        const failuresRows = data.testFailures
            .map(
                (f) => `
        <tr>
            <td>${f.name}</td>
            <td>${f.failureRate}%</td>
            <td><span style="color: ${f.severity === 'high' ? '#ff5630' : '#ff991f'};">${f.severity.toUpperCase()}</span></td>
            <td><i>${f.suggestion}</i></td>
        </tr>
    `
            )
            .join('');

        return `
        <h1>${reportType}: Pipeline Health Status</h1>
        <p><strong>Date:</strong> ${new Date().toLocaleDateString()}</p>
        <p><strong>Generated:</strong> ${new Date().toLocaleString()}</p>
        
        <h2>1. Executive Summary</h2>
        <table style="width: 100%;">
            <tr>
                <td style="background-color: ${color}; color: white; padding: 10px; border-radius: 5px;">
                    <h3>Health Score: ${data.pipelineHealth.score}%</h3>
                    <p>Status: <strong>${data.pipelineHealth.status.toUpperCase()}</strong></p>
                </td>
                <td style="padding: 10px;">
                    <h3>Release Risk</h3>
                    <p>Score: ${data.riskScore.score.toFixed(1)}/100</p>
                    <p>Expected Fail Rate: ${data.riskScore.expectedFailureRate.toFixed(1)}%</p>
                    <p>Trend: ${data.riskScore.trend.toUpperCase()}</p>
                </td>
            </tr>
        </table>

        <h2>2. ${isPostmortem ? 'Root Cause Analysis (AI-Powered)' : 'Test Execution Summary'}</h2>
        <p>${isPostmortem
                ? 'The pipeline health is critical. Below are the identified root causes and AI-driven suggestions for remediation.'
                : 'All systems operational. Minor test fluctuations observed below.'
            }</p>

        <table data-layout="default" style="width: 100%; border-collapse: collapse;">
            <thead>
                <tr style="background-color: #f4f5f7;">
                    <th style="padding: 8px; border: 1px solid #dfe1e6;">Test Name</th>
                    <th style="padding: 8px; border: 1px solid #dfe1e6;">Failure Probability</th>
                    <th style="padding: 8px; border: 1px solid #dfe1e6;">Severity</th>
                    <th style="padding: 8px; border: 1px solid #dfe1e6;">AI Suggestion</th>
                </tr>
            </thead>
            <tbody>
                ${failuresRows || '<tr><td colspan="4" style="padding: 8px; text-align: center;">No failures detected.</td></tr>'}
            </tbody>
        </table>

        <h2>3. Action Items</h2>
        <ul>
            ${data.riskScore.score > 50 ? '<li>🔴 <strong>High Risk Release</strong>: Manual approval recommended before deployment.</li>' : ''}
            ${data.testFailures.some((f) => f.failureRate > 80) ? '<li>⚠️ <strong>Flaky Tests Detected</strong>: Quarantining high-failure tests is advised.</li>' : ''}
            ${data.testFailures.length > 0 ? '<li>📋 Check automated Jira tickets for specific test failure assignments.</li>' : ''}
            <li>✅ Review all test results before proceeding with release.</li>
        </ul>

        <h2>4. Metrics Summary</h2>
        <p><strong>Total Failed Tests:</strong> ${data.pipelineHealth.failedTestCount}</p>
        <p><strong>Average Failure Rate:</strong> ${data.testFailures.length > 0 ? (data.testFailures.reduce((sum, f) => sum + f.failureRate, 0) / data.testFailures.length).toFixed(1) : 0}%</p>
        <p><strong>High Severity Issues:</strong> ${data.testFailures.filter((f) => f.severity === 'high').length}</p>
    `;
    }

    async publishReport(data: DashboardData): Promise<{ success: boolean; url?: string; pageId?: string }> {
        if (!this.client) {
            throw new AppError('Confluence client not initialized', 503, 'CONFLUENCE_NOT_CONFIGURED');
        }

        try {
            const timestamp = new Date().toISOString().split('T')[0];
            const title = `Pipeline Health Report - ${timestamp}`;
            const content = this.generateReportHtml(data);

            logger.info(`Publishing Confluence report: ${title}`);

            const payload = {
                title,
                type: 'page',
                space: { key: config.confluence.spaceKey },
                body: {
                    storage: {
                        value: content,
                        representation: 'storage',
                    },
                },
            };

            const response = await this.client.post('/content', payload);

            const pageUrl = `${this.baseUrl}${response.data._links.webui}`;

            logger.info(`✅ Confluence report published: ${pageUrl}`);

            return {
                success: true,
                url: pageUrl,
                pageId: response.data.id,
            };
        } catch (error: any) {
            logger.error('Failed to publish Confluence report:', error.response?.data || error.message);
            throw new AppError(
                'Failed to publish Confluence report',
                error.response?.status || 500,
                'CONFLUENCE_PUBLISH_ERROR'
            );
        }
    }

    async getPage(pageId: string): Promise<any> {
        if (!this.client) {
            throw new AppError('Confluence client not initialized', 503, 'CONFLUENCE_NOT_CONFIGURED');
        }

        try {
            const response = await this.client.get(`/content/${pageId}`, {
                params: {
                    expand: 'body.storage,version',
                },
            });

            return response.data;
        } catch (error: any) {
            logger.error(`Failed to get Confluence page ${pageId}:`, error.message);
            throw new AppError(
                'Failed to get Confluence page',
                error.response?.status || 500,
                'CONFLUENCE_GET_ERROR'
            );
        }
    }

    async updatePage(pageId: string, data: DashboardData): Promise<{ success: boolean }> {
        if (!this.client) {
            throw new AppError('Confluence client not initialized', 503, 'CONFLUENCE_NOT_CONFIGURED');
        }

        try {
            // Get current page to get version
            const currentPage = await this.getPage(pageId);
            const content = this.generateReportHtml(data);

            const payload = {
                version: {
                    number: currentPage.version.number + 1,
                },
                title: currentPage.title,
                type: 'page',
                body: {
                    storage: {
                        value: content,
                        representation: 'storage',
                    },
                },
            };

            await this.client.put(`/content/${pageId}`, payload);

            logger.info(`✅ Confluence page updated: ${pageId}`);

            return { success: true };
        } catch (error: any) {
            logger.error('Failed to update Confluence page:', error.message);
            throw new AppError(
                'Failed to update Confluence page',
                error.response?.status || 500,
                'CONFLUENCE_UPDATE_ERROR'
            );
        }
    }
}

export default new ConfluenceService();
