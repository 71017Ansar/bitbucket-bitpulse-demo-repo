import axios from 'axios';
import dotenv from 'dotenv';
import path from 'path';

// Load environment variables from the parent directory's .env file
dotenv.config({ path: path.join(__dirname, '../../.env') });

const username = process.env.BITBUCKET_USERNAME;
const appPassword = process.env.BITBUCKET_APP_PASSWORD;
const workspace = process.env.BITBUCKET_WORKSPACE;
const repoSlug = process.env.BITBUCKET_REPO_SLUG;

console.log('--- Bitbucket Auth Debugger ---');
console.log('Environment file path:', path.join(__dirname, '../../.env'));
console.log('Username:', username ? 'LOADED' : 'MISSING', `(${username})`);
console.log('App Password:', appPassword ? 'LOADED' : 'MISSING', appPassword ? '(Hidden)' : '');
console.log('Workspace:', workspace);
console.log('Repo Slug:', repoSlug);

if (!username || !appPassword) {
    console.error('❌ Missing credentials! Please check your .env file.');
    process.exit(1);
}

const auth = Buffer.from(`${username}:${appPassword}`).toString('base64');

async function testAuth() {
    try {
        console.log('\nTesting connection to Bitbucket API...');
        // Try to fetch the user profile (simple auth check)
        const userRes = await axios.get('https://api.bitbucket.org/', {
            headers: {
                'Authorization': `Basic ${auth}`,
                'Accept': 'application/json'
            }
        });
        console.log('✅ Authentication SUCCESSFUL!');
        console.log('User Display Name:', userRes.data.display_name);
        console.log('User UUID:', userRes.data.uuid);

        if (workspace && repoSlug) {
            console.log(`\nTesting access to repo: ${workspace}/${repoSlug}...`);
            const repoRes = await axios.get(`https://api.bitbucket.org/${workspace}/${repoSlug}`, {
                headers: {
                    'Authorization': `Basic ${auth}`,
                    'Accept': 'application/json'
                }
            });
            console.log('✅ Repository Access SUCCESSFUL!');
            console.log('Repo Name:', repoRes.data.name);
            console.log('Repo Private:', repoRes.data.is_private);
        }

    } catch (error: any) {
        console.error('❌ Authentication FAILED');
        if (error.response) {
            console.error('Status:', error.response.status);
            console.error('Data:', JSON.stringify(error.response.data, null, 2));
        } else {
            console.error('Error:', error.message);
        }
    }
}

testAuth();
