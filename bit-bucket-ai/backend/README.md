# Backend API - BitBucket AI Pipeline Healthcare

## Overview

Node.js/Express backend API providing secure proxy access to Bitbucket, Jira, and Confluence APIs with AI-powered test failure analysis using OpenAI GPT-4.

## Features

- 🔒 **Secure API Proxy**: Handles all external API calls server-side
- 🤖 **AI-Powered Analysis**: OpenAI GPT-4 integration for intelligent test failure insights
- 💾 **Smart Caching**: Response caching to reduce API calls and costs
- 📊 **Health Monitoring**: Pipeline health scoring and trend analysis
- 🛡️ **Security**: Helmet, CORS, rate limiting, and request validation
- 📝 **Comprehensive Logging**: Winston logger with file and console output
- ⚡ **Performance**: Connection pooling, caching, and optimized queries

## Quick Start

### Prerequisites

- Node.js 18+ and npm
- PostgreSQL 14+ (optional - works without DB initially)
- OpenAI API key (optional - falls back to pattern matching)

### Installation

```bash
cd backend
npm install
```

### Configuration

1. Copy `.env.example` to `.env`:
   ```bash
   cp .env.example .env
   ```

2. Configure environment variables:
   ```env
   # Required
   PORT=3000
   CORS_ORIGIN=http://localhost:5173

   # Bitbucket (required for pipeline data)
   BITBUCKET_WORKSPACE=your_workspace
   BITBUCKET_REPO_SLUG=your_repo
   BITBUCKET_USERNAME=your_username
   BITBUCKET_APP_PASSWORD=your_app_password

   # OpenAI (optional - AI features)
   OPENAI_API_KEY=sk-your-key-here

   # Database (optional)
   DB_HOST=localhost
   DB_NAME=bitbucket_ai
   DB_USER=postgres
   DB_PASSWORD=your_password
   ```

### Running

```bash
# Development mode (with hot reload)
npm run dev

# Production build
npm run build
npm start
```

The server will start at `http://localhost:3000`

## API Endpoints

### Health Check
```
GET /health
```
Returns server health status and database connection state.

### Bitbucket

#### Get Recent Pipelines
```
GET /api/bitbucket/pipelines?count=10
```

#### Get Test Failures for Pipeline
```
GET /api/bitbucket/pipelines/:uuid/failures
```

#### Get Pipeline Health Score
```
GET /api/bitbucket/health?count=10
```

#### Get Dashboard Metrics (with AI analysis)
```
GET /api/bitbucket/dashboard
```
Returns comprehensive dashboard data including:
- Pipeline health score
- AI-analyzed test failures
- Risk assessment
- Trend data

## Architecture

```
backend/
├── src/
│   ├── config/          # Environment and database configuration
│   ├── middleware/      # Express middleware (errors, validation)
│   ├── routes/          # API route handlers
│   ├── services/        # Business logic (Bitbucket, AI, etc.)
│   ├── utils/           # Utilities (logger, cache)
│   └── app.ts           # Express app setup
├── tests/               # Test files
└── logs/                # Log files (generated)
```

## Key Services

### Bitbucket Service (`services/bitbucket.service.ts`)
- Authenticates with Bitbucket API
- Fetches pipeline data and test failures
- Calculates health scores
- Implements caching layer

### AI Service (`services/ai.service.ts`)
- Integrates with OpenAI GPT-4
- Analyzes test failures with context
- Falls back to pattern matching when OpenAI unavailable
- Caches analysis results

### Cache Manager (`utils/cache.ts`)
- In-memory caching with TTL
- Reduces external API calls
- Improves response times

### Logger (`utils/logger.ts`)
- Winston-based logging
- Console and file outputs
- Different log levels for dev/prod

## Environment Variables

| Variable | Required | Default | Description |
|----------|----------|---------|-------------|
| `PORT` | No | 3000 | Server port |
| `NODE_ENV` | No | development | Environment mode |
| `CORS_ORIGIN` | No | http://localhost:5173 | Allowed CORS origin |
| `BITBUCKET_WORKSPACE` | Yes | - | Bitbucket workspace ID |
| `BITBUCKET_REPO_SLUG` | Yes | - | Repository slug |
| `BITBUCKET_USERNAME` | Yes | - | Bitbucket username |
| `BITBUCKET_APP_PASSWORD` | Yes | - | Bitbucket app password |
| `OPENAI_API_KEY` | No | - | OpenAI API key |
| `OPENAI_MODEL` | No | gpt-4 | OpenAI model to use |
| `DB_HOST` | No | localhost | PostgreSQL host |
| `DB_NAME` | No | bitbucket_ai | Database name |

## Security Features

- **Helmet**: Security headers
- **CORS**: Configurable origin whitelist
- **Rate Limiting**: 100 requests per 15 minutes per IP
- **Input Validation**: Express-validator on all inputs
- **Error Handling**: No sensitive data in error responses

## Development

### Testing
```bash
npm test
npm run test:watch
npm run test:coverage
```

### Linting
```bash
npm run lint
```

### Building
```bash
npm run build
```

## Deployment

### Docker (Recommended)
```bash
docker build -t bitbucket-ai-backend .
docker run -p 3000:3000 --env-file .env bitbucket-ai-backend
```

### Railway/Render
1. Connect your Git repository
2. Set environment variables in dashboard
3. Deploy automatically on push

## Troubleshooting

### Database Connection Issues
- The app works without a database (for API proxy functionality)
- Database is only needed for historical data storage
- Check logs for connection status

### OpenAI API Issues
- App falls back to pattern-based analysis if OpenAI unavailable
- Check API key validity
- Monitor usage at platform.openai.com

### Bitbucket API Errors
- Verify credentials in `.env`
- Check workspace and repo slug are correct
- Ensure app password has correct permissions

## License

MIT
