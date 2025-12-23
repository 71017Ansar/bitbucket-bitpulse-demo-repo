import dotenv from 'dotenv';

dotenv.config();

interface Config {
    port: number;
    nodeEnv: string;
    database: {
        host: string;
        port: number;
        name: string;
        user: string;
        password: string;
    };
    bitbucket: {
        workspace: string;
        repoSlug: string;
        username: string;
        appPassword: string;
    };
    jira: {
        domain: string;
        email: string;
        apiToken: string;
        projectKey: string;
    };
    confluence: {
        domain: string;
        spaceKey: string;
    };
    openai: {
        apiKey: string;
        model: string;
        maxTokens: number;
    };
    security: {
        jwtSecret: string;
    };
    cache: {
        ttl: number;
    };
    rateLimit: {
        windowMs: number;
        maxRequests: number;
    };
    cors: {
        origin: string;
    };
}

const config: Config = {
    port: parseInt(process.env.PORT || '3000', 10),
    nodeEnv: process.env.NODE_ENV || 'development',
    database: {
        host: process.env.DB_HOST || 'localhost',
        port: parseInt(process.env.DB_PORT || '5432', 10),
        name: process.env.DB_NAME || 'bitbucket_ai',
        user: process.env.DB_USER || 'postgres',
        password: process.env.DB_PASSWORD || '',
    },
    bitbucket: {
        workspace: process.env.BITBUCKET_WORKSPACE || '',
        repoSlug: process.env.BITBUCKET_REPO_SLUG || '',
        username: process.env.BITBUCKET_USERNAME || '',
        appPassword: process.env.BITBUCKET_APP_PASSWORD || '',
    },
    jira: {
        domain: process.env.JIRA_DOMAIN || '',
        email: process.env.JIRA_EMAIL || '',
        apiToken: process.env.JIRA_API_TOKEN || '',
        projectKey: process.env.JIRA_PROJECT_KEY || 'PROJ',
    },
    confluence: {
        domain: process.env.CONFLUENCE_DOMAIN || '',
        spaceKey: process.env.CONFLUENCE_SPACE_KEY || 'DEV',
    },
    openai: {
        apiKey: process.env.OPENAI_API_KEY || '',
        model: process.env.OPENAI_MODEL || 'gpt-4',
        maxTokens: parseInt(process.env.OPENAI_MAX_TOKENS || '1000', 10),
    },
    security: {
        jwtSecret: process.env.JWT_SECRET || 'default-secret-change-in-production',
    },
    cache: {
        ttl: parseInt(process.env.CACHE_TTL || '300', 10),
    },
    rateLimit: {
        windowMs: parseInt(process.env.RATE_LIMIT_WINDOW_MS || '900000', 10),
        maxRequests: parseInt(process.env.RATE_LIMIT_MAX_REQUESTS || '100', 10),
    },
    cors: {
        origin: process.env.CORS_ORIGIN || 'http://localhost:5173',
    },
};

export default config;
