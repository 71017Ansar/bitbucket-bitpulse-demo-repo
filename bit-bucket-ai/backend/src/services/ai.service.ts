import OpenAI from 'openai';
import config from '../config/environment';
import logger from '../utils/logger';
import cache from '../utils/cache';
import { AppError } from '../middleware/errorHandler.middleware';

export interface AIAnalysisResult {
    suggestion: string;
    rootCauseCategory: 'Network' | 'Timeout' | 'Assertion' | 'Environment' | 'Unknown';
    isFlaky: boolean;
    failureProbability: number;
    confidence: number;
}

class AIService {
    private client: OpenAI | null = null;

    constructor() {
        this.initializeClient();
    }

    private initializeClient(): void {
        const { apiKey } = config.openai;

        if (!apiKey || apiKey === 'sk-your-openai-api-key') {
            logger.warn('OpenAI API key not configured - AI features will use fallback analysis');
            return;
        }

        this.client = new OpenAI({ apiKey });
        logger.info('✅ OpenAI client initialized');
    }

    async analyzeTestFailure(
        errorMessage: string,
        testName: string,
        historicalFailures: number[] = []
    ): Promise<AIAnalysisResult> {
        const cacheKey = `ai:analysis:${Buffer.from(errorMessage).toString('base64').substring(0, 50)}`;

        // Check cache
        const cachedResult = cache.get<AIAnalysisResult>(cacheKey);
        if (cachedResult) {
            logger.debug('Returning cached AI analysis');
            return cachedResult;
        }

        // If OpenAI not configured, use fallback pattern-based analysis
        if (!this.client) {
            return this.fallbackAnalysis(errorMessage, historicalFailures);
        }

        try {
            logger.info(`Analyzing test failure with AI: ${testName}`);

            const failureRate = historicalFailures.length > 0
                ? historicalFailures.reduce((a, b) => a + b, 0) / historicalFailures.length
                : 0;

            const prompt = this.buildAnalysisPrompt(errorMessage, testName, failureRate);

            const response = await this.client.chat.completions.create({
                model: config.openai.model,
                messages: [
                    {
                        role: 'system',
                        content: 'You are an expert DevOps AI assistant specializing in analyzing CI/CD test failures. Provide concise, actionable insights.',
                    },
                    {
                        role: 'user',
                        content: prompt,
                    },
                ],
                max_tokens: config.openai.maxTokens,
                temperature: 0.3,
            });

            const aiText = response.choices[0]?.message?.content || '';
            const result = this.parseAIResponse(aiText, historicalFailures);

            cache.set(cacheKey, result, 3600); // Cache for 1 hour
            logger.info(`✅ AI analysis completed for ${testName}`);

            return result;
        } catch (error: any) {
            logger.error('AI analysis failed, using fallback:', error.message);
            return this.fallbackAnalysis(errorMessage, historicalFailures);
        }
    }

    private buildAnalysisPrompt(errorMessage: string, testName: string, failureRate: number): string {
        return `Analyze this test failure:

Test Name: ${testName}
Error Message: ${errorMessage}
Historical Failure Rate: ${(failureRate * 100).toFixed(1)}%

Provide analysis in this format:
ROOT_CAUSE: [Network|Timeout|Assertion|Environment|Unknown]
IS_FLAKY: [true|false]
SUGGESTION: [One concise sentence with actionable advice]
CONFIDENCE: [0.0-1.0]`;
    }

    private parseAIResponse(aiText: string, historicalFailures: number[]): AIAnalysisResult {
        const rootCauseMatch = aiText.match(/ROOT_CAUSE:\s*(\w+)/i);
        const flakyMatch = aiText.match(/IS_FLAKY:\s*(true|false)/i);
        const suggestionMatch = aiText.match(/SUGGESTION:\s*(.+?)(?=\n|$)/i);
        const confidenceMatch = aiText.match(/CONFIDENCE:\s*([\d.]+)/i);

        const failureRate = historicalFailures.length > 0
            ? historicalFailures.reduce((a, b) => a + b, 0) / historicalFailures.length
            : 0;

        const rootCauseCategory = (rootCauseMatch?.[1] as any) || 'Unknown';
        const isFlaky = flakyMatch?.[1] === 'true';
        const suggestion = suggestionMatch?.[1]?.trim() || 'Review test logs for more details.';
        const confidence = parseFloat(confidenceMatch?.[1] || '0.7');
        const failureProbability = Math.min(Math.round(failureRate * 100 * 1.2), 99);

        return {
            rootCauseCategory,
            isFlaky,
            suggestion,
            confidence,
            failureProbability,
        };
    }

    private fallbackAnalysis(errorMessage: string, historicalFailures: number[]): AIAnalysisResult {
        logger.debug('Using fallback pattern-based analysis');

        const patterns = [
            { regex: /timeout|timed out/i, category: 'Timeout' as const, suggestion: 'Increase timeout threshold or optimize queries.' },
            { regex: /network|connection refused|503|404/i, category: 'Network' as const, suggestion: 'Network instability. Mock external APIs or check connectivity.' },
            { regex: /401|403|unauthorized|token/i, category: 'Environment' as const, suggestion: 'Authentication failure. Verify credentials and tokens.' },
            { regex: /referenceerror|undefined|null/i, category: 'Assertion' as const, suggestion: 'Null pointer exception. Check for uninitialized variables.' },
            { regex: /expected .* to equal|assertionerror/i, category: 'Assertion' as const, suggestion: 'Logic error. Review recent code changes.' },
        ];

        const matchedPattern = patterns.find(p => p.regex.test(errorMessage));

        const failureRate = historicalFailures.length > 0
            ? historicalFailures.reduce((a, b) => a + b, 0) / historicalFailures.length
            : 0;

        const isFlaky = failureRate > 0.3 && failureRate < 0.7;
        const failureProbability = Math.min(Math.round(failureRate * 100 * 1.2), 99);

        return {
            rootCauseCategory: matchedPattern?.category || 'Unknown',
            suggestion: matchedPattern?.suggestion || 'Review logs for stack trace details.',
            isFlaky,
            failureProbability,
            confidence: matchedPattern ? 0.6 : 0.3,
        };
    }
}

export default new AIService();
