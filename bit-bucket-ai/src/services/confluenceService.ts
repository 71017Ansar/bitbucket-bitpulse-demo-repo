import axios from 'axios';
import type { DashboardData } from './dashboardService';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:3000/api';

export interface ConfluencePublishResult {
    success: boolean;
    url?: string;
    pageId?: string;
}

/**
 * Publish dashboard report to Confluence
 */
export const publishConfluenceReport = async (
    data: DashboardData
): Promise<ConfluencePublishResult> => {
    try {
        const response = await axios.post<{
            success: boolean;
            data: ConfluencePublishResult;
        }>(`${API_BASE_URL}/confluence/report`, data);

        if (response.data.success) {
            console.log('✅ Confluence report published:', response.data.data.url);
            return response.data.data;
        }

        throw new Error('Failed to publish Confluence report');
    } catch (error: any) {
        console.error('[ConfluenceService] Publish failed:', error);
        throw new Error(
            error.response?.data?.error?.message || 'Failed to publish Confluence report'
        );
    }
};

/**
 * Get Confluence page by ID
 */
export const getConfluencePage = async (pageId: string): Promise<any> => {
    try {
        const response = await axios.get<{
            success: boolean;
            data: any;
        }>(`${API_BASE_URL}/confluence/page/${pageId}`);

        if (response.data.success) {
            return response.data.data;
        }

        throw new Error('Failed to get Confluence page');
    } catch (error: any) {
        console.error('[ConfluenceService] Get page failed:', error);
        throw new Error(
            error.response?.data?.error?.message || 'Failed to get Confluence page'
        );
    }
};

/**
 * Update existing Confluence page with new dashboard data
 */
export const updateConfluencePage = async (
    pageId: string,
    data: DashboardData
): Promise<boolean> => {
    try {
        const response = await axios.put<{
            success: boolean;
        }>(`${API_BASE_URL}/confluence/page/${pageId}`, data);

        if (response.data.success) {
            console.log('✅ Confluence page updated');
            return true;
        }

        return false;
    } catch (error: any) {
        console.error('[ConfluenceService] Update failed:', error);
        throw new Error(
            error.response?.data?.error?.message || 'Failed to update Confluence page'
        );
    }
};
