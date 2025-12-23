import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:3000/api';

export interface DashboardData {
  riskScore: {
    score: number;
    trend: 'up' | 'down' | 'stable';
    trendValue: number;
    expectedFailureRate: number;
  };
  pipelineHealth: {
    status: 'healthy' | 'warning' | 'risk';
    score: number;
    trend: number[];
    failedTestCount: number;
  };
  testFailures: TestFailure[];
  // New DevOps Metrics
  buildDuration: {
    date: string;
    durationSeconds: number;
  }[];
  failureFrequency: {
    date: string;
    count: number;
  }[];
}


export interface TestFailure {
  id: string;
  name: string;
  failureRate: number;
  lastRun: string;
  suggestion: string;
  severity: 'high' | 'medium' | 'low';
}

// Real API Call - Now uses backend
export const fetchDashboardData = async (): Promise<DashboardData> => {
  try {
    const response = await axios.get<{ success: boolean; data: DashboardData }>(
      `${API_BASE_URL}/bitbucket/dashboard`
    );

    if (response.data.success) {
      console.log('✅ Successfully fetched dashboard data from backend');
      return response.data.data;
    }

    throw new Error('Invalid response from backend');
  } catch (error) {
    console.warn('Backend API failed, using fallback mock data:', error);

    // Fallback to mock data for development
    return new Promise((resolve) => {
      setTimeout(() => {
        resolve(getMockData());
      }, 500);
    });
  }
};

const getMockData = (): DashboardData => ({
  riskScore: {
    score: 65,
    trend: 'up',
    trendValue: 12,
    expectedFailureRate: 65
  },
  pipelineHealth: {
    status: 'warning',
    score: 58,
    trend: [65, 62, 60, 58, 55, 58],
    failedTestCount: 3
  },
  buildDuration: [
    { date: 'Mon', durationSeconds: 420 },
    { date: 'Tue', durationSeconds: 380 },
    { date: 'Wed', durationSeconds: 510 },
    { date: 'Thu', durationSeconds: 390 },
    { date: 'Fri', durationSeconds: 360 },
    { date: 'Sat', durationSeconds: 200 },
    { date: 'Sun', durationSeconds: 220 },
  ],
  failureFrequency: [
    { date: 'Mon', count: 12 },
    { date: 'Tue', count: 8 },
    { date: 'Wed', count: 15 },
    { date: 'Thu', count: 5 },
    { date: 'Fri', count: 3 },
    { date: 'Sat', count: 1 },
    { date: 'Sun', count: 0 },
  ],
  testFailures: [
    {
      id: '1',
      name: 'auth/login.test.ts',
      failureRate: 45,
      lastRun: '10 mins ago',
      suggestion: 'Increase timeout for auth service mock, detected race condition.',
      severity: 'high'
    },
    {
      id: '2',
      name: 'checkout/payment_gateway.spec.js',
      failureRate: 28,
      lastRun: '1 hour ago',
      suggestion: 'Mock third-party payment provider response. Flaky connection detected.',
      severity: 'medium'
    },
    {
      id: '3',
      name: 'components/Button.test.tsx',
      failureRate: 15,
      lastRun: '2 hours ago',
      suggestion: 'Snapshot mismatch due to recent UI update. Update snapshot.',
      severity: 'low'
    },
    {
      id: '4',
      name: 'api/user_profile.test.js',
      failureRate: 8,
      lastRun: '3 hours ago',
      suggestion: 'Check database clean-up scripts, possible data pollution.',
      severity: 'low'
    }
  ]
});
