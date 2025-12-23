/**
 * Rovo Agent Service
 * 
 * This service simulates an AI agent that analyzes test failures.
 * It uses heuristic pattern matching and statistical analysis to:
 * 1. Predict failure probabilities
 * 2. Identify flaky tests
 * 3. Suggest root causes based on error signatures
 */

export interface AIAnalysisResult {
    suggestion: string;
    rootCauseCategory: 'Network' | 'Timeout' | 'Assertion' | 'Environment' | 'Unknown';
    isFlaky: boolean;
    failureProbability: number; // 0-100
}

const ERROR_PATTERNS = [
    {
        regex: /timeout|timed out|did not complete/i,
        category: 'Timeout',
        suggestion: 'Test timed out. Suggest increasing the timeout threshold or optimizing database queries in the setup phase.'
    },
    {
        regex: /network|connection refused|503|404/i,
        category: 'Network',
        suggestion: 'Network instability detected. Ensure external APIs are mocked or the CI environment has outbound access.'
    },
    {
        regex: /401|403|unauthorized|forbidden|token/i,
        category: 'Environment',
        suggestion: 'Authentication failure. Verify that CI secrets/tokens are correctly expired or environment variables are set.'
    },
    {
        regex: /referenceerror|undefined|null/i,
        category: 'Assertion',
        suggestion: 'Possible Null Pointer Exception. Check for uninitialized variables or missing optional chaining (?.) in the response handler.'
    },
    {
        regex: /expected .* to equal .*|assertionerror/i,
        category: 'Assertion',
        suggestion: 'Logic error. The received value did not match the expected snapshot. Review recent code changes in this business logic.'
    },
    {
        regex: /memory|heap|javascript heap out of memory/i,
        category: 'Environment',
        suggestion: 'Memory leak or resource exhaustion. Check for unclosed handles or increase Node.js max-old-space-size.'
    }
] as const;

/**
 * AI Brain: Analyzes a single test failure message
 */
export const analyzeTestFailure = (errorMessage: string, historicalFailures: number[]): AIAnalysisResult => {
    // 1. Root Cause Analysis (Pattern Matching)
    let matchedPattern = ERROR_PATTERNS.find(p => p.regex.test(errorMessage));

    // Fallback if no specific pattern found
    const rootCauseResult = matchedPattern ? {
        category: matchedPattern.category,
        suggestion: matchedPattern.suggestion
    } : {
        category: 'Unknown',
        suggestion: 'Generic failure. Review logs for stack trace details. Consider adding specific error handling.'
    };

    // 2. Flakiness Detection
    // Logic: If recent history has a mix of 0 (pass) and 1 (fail), it's flaky.
    // For this demo, we infer flakiness if probability is middling (30-70%)
    const recentFailRate = historicalFailures.length > 0
        ? historicalFailures.reduce((a, b) => a + b, 0) / historicalFailures.length
        : 0;

    const isFlaky = recentFailRate > 0.3 && recentFailRate < 0.7;

    // 3. Failure Prediction
    // Simple linear projection + weighting recent failures higher
    const failureProbability = Math.min(Math.round(recentFailRate * 100 * 1.2), 99);

    let finalSuggestion = rootCauseResult.suggestion;
    if (isFlaky) {
        finalSuggestion = `[FLAKY DETECTED] Intermittent failure (${Math.round(recentFailRate * 100)}% rate). Suggestion: Check for race conditions, unawaited promises, or environment instability.`;
    } else if (failureProbability > 40) {
        finalSuggestion = `[HIGH RISK] High failure rate detected. Suggestion: Improve test isolation and mock external dependencies to reduce brittleness.`;
    } else if (failureProbability > 10) {
        finalSuggestion = `[RISK WARNING] Trend indicates rising instability. Suggestion: Review recent commits impacting this module.`;
    }

    return {
        suggestion: finalSuggestion as string,
        rootCauseCategory: rootCauseResult.category as any,
        isFlaky,
        failureProbability
    };
};
