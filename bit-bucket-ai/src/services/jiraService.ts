import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:3000/api';

export interface JiraIssue {
    key: string;
    id: string;
    summary: string;
    status: string;
    url: string;
}

export interface TestFailure {
    id: string;
    name: string;
    failureRate: number;
    lastRun: string;
    suggestion: string;
    severity: 'high' | 'medium' | 'low';
}

/**
 * Create or find existing Jira issue for test failure
 */
export const manageTestFailureIssue = async (
    failure: TestFailure
): Promise<{ issue: JiraIssue; isNew: boolean }> => {
    try {
        const response = await axios.post<{
            success: boolean;
            data: { issue: JiraIssue; isNew: boolean };
        }>(`${API_BASE_URL}/jira/issue`, failure);

        if (response.data.success) {
            return response.data.data;
        }

        throw new Error('Failed to manage Jira issue');
    } catch (error: any) {
        console.error('[JiraService] Failed to create/find issue:', error);
        throw new Error(error.response?.data?.error?.message || 'Failed to manage Jira issue');
    }
};

/**
 * Search for existing Jira issue by test name
 */
export const findIssueBySummary = async (testName: string): Promise<JiraIssue | null> => {
    try {
        const response = await axios.post<{
            success: boolean;
            data: JiraIssue | null;
        }>(`${API_BASE_URL}/jira/search`, { testName });

        if (response.data.success) {
            return response.data.data;
        }

        return null;
    } catch (error: any) {
        console.error('[JiraService] Search failed:', error);
        return null;
    }
};

/**
 * Get Jira issue by key
 */
export const getIssue = async (issueKey: string): Promise<JiraIssue> => {
    try {
        const response = await axios.get<{
            success: boolean;
            data: JiraIssue;
        }>(`${API_BASE_URL}/jira/issue/${issueKey}`);

        if (response.data.success) {
            return response.data.data;
        }

        throw new Error('Failed to get Jira issue');
    } catch (error: any) {
        console.error('[JiraService] Get issue failed:', error);
        throw new Error(error.response?.data?.error?.message || 'Failed to get Jira issue');
    }
};
