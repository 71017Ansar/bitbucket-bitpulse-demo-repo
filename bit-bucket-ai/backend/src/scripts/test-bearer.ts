import axios from 'axios';
import dotenv from 'dotenv';
import path from 'path';

dotenv.config({ path: path.join(__dirname, '../../.env') });

const token = process.env.BITBUCKET_APP_PASSWORD;

async function testBearer() {
    if (!token) {
        console.error('No token found');
        return;
    }

    console.log('Testing token as Bearer token...');
    try {
        const response = await axios.get('https://api.bitbucket.org/2.0/user', {
            headers: {
                'Authorization': `Bearer ${token.trim()}`,
                'Accept': 'application/json'
            }
        });
        console.log('✅ Bearer Auth SUCCESS!');
        console.log('User:', response.data.display_name);
    } catch (error: any) {
        console.log('❌ Bearer Auth FAILED. Status:', error.response?.status);
    }
}

testBearer();
