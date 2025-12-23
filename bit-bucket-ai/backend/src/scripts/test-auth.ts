import axios from 'axios';
import * as dotenv from 'dotenv';
import path from 'path';

// Load .env from backend root
dotenv.config({ path: path.join(__dirname, '../../.env') });

const WORKSPACE = process.env.BITBUCKET_WORKSPACE;
const REPO_SLUG = process.env.BITBUCKET_REPO_SLUG;
const APP_PASSWORD = process.env.BITBUCKET_APP_PASSWORD;
const CURRENT_USER = process.env.BITBUCKET_USERNAME;

const CANDIDATES = [
    CURRENT_USER,
    'muhammadansar31',
    'alimuhammadansar31',
    'alimuhammadansar31@gmail.com'
];

async function testConnection(username: string | undefined) {
    if (!username) return;

    // Test 1: Verify Identity (Who am I?)
    console.log(`\n--- Testing [${username}] Identity ---`);
    try {
        const auth = Buffer.from(`${username}:${APP_PASSWORD?.trim()}`).toString('base64');
        const response = await axios.get(
            `https://api.bitbucket.org/2.0/user`,
            {
                headers: {
                    'Authorization': `Basic ${auth}`,
                    'Accept': 'application/json'
                }
            }
        );
        console.log(`✅ AUTH SUCCESS! Valid credentials for User: ${response.data.display_name} (${response.data.uuid})`);
    } catch (error: any) {
        console.log(`❌ AUTH FAILED (Identity Check). Status: ${error.response?.status}`);
        // If identity fails, no point checking pipeline
        return false;
    }

    // Test 2: Verify Repo Access
    console.log(`    -> Checking access to repo: ${WORKSPACE}/${REPO_SLUG}`);
    try {
        const auth = Buffer.from(`${username}:${APP_PASSWORD?.trim()}`).toString('base64');
        const response = await axios.get(
            `https://api.bitbucket.org/${WORKSPACE}/${REPO_SLUG}/pipelines/`,
            {
                headers: {
                    'Authorization': `Basic ${auth}`,
                    'Accept': 'application/json'
                },
                params: { pagelen: 1 }
            }
        );
        console.log(`    ✅ REPO ACCESS SUCCESS! Pipeline fetch worked.`);
        return true;
    } catch (error: any) {
        console.log(`    ❌ REPO ACCESS FAILED. Status: ${error.response?.status} - ${error.response?.statusText}`);
        return false;
    }
}

async function run() {
    console.log('--- Bitbucket Deep Diagnostic ---');
    console.log(`Workspace: ${WORKSPACE}`);
    console.log(`Repo:      ${REPO_SLUG}`);

    if (!APP_PASSWORD) {
        console.error("CRITICAL: BITBUCKET_APP_PASSWORD is missing in .env");
        return;
    }

    console.log(`Password:  ${APP_PASSWORD.length} chars (First 2: ${APP_PASSWORD.substring(0, 2)}***)`);
    if (APP_PASSWORD !== APP_PASSWORD.trim()) {
        console.warn("⚠️ WARNING: Your password has leading/trailing spaces! The script will trim it, but you should fix .env.");
    }

    // Deduplicate candidates
    const uniqueCandidates = [...new Set(CANDIDATES)].filter(Boolean) as string[];

    for (const user of uniqueCandidates) {
        const success = await testConnection(user);
        if (success) {
            console.log(`\n✨ RESOLUTION FOUND: Set BITBUCKET_USERNAME=${user}`);
            process.exit(0);
        }
    }

    console.log('\n❌ ALL ATTEMPTS FAILED.');
}

run();
