import dotenv from "dotenv";
dotenv.config();

// Environment variable validation
const requiredEnvVars = [
    'AWS_ACCESS_KEY_ID',
    'AWS_SECRET_ACCESS_KEY',
    'AWS_ENDPOINT',
    'AWS_BUCKET_NAME'
];

const optionalEnvVars = [
    'PORT',
    'NODE_ENV',
    'REDIS_URL',
    'BUILD_TIMEOUT',
    'UPLOAD_DELAY'
];

// Validate required environment variables
export function validateConfig() {
    const missingVars: string[] = [];
    
    for (const envVar of requiredEnvVars) {
        if (!process.env[envVar]) {
            missingVars.push(envVar);
        }
    }
    
    if (missingVars.length > 0) {
        throw new Error(`Missing required environment variables: ${missingVars.join(', ')}`);
    }
    
    console.log('✅ All required environment variables are set');
    console.log(`Environment: ${process.env.NODE_ENV || 'development'}`);
}

// Configuration object with defaults
export const config = {
    port: parseInt(process.env.PORT || '3000'),
    nodeEnv: process.env.NODE_ENV || 'development',
    redisUrl: process.env.REDIS_URL || 'redis://localhost:6379',
    aws: {
        accessKeyId: process.env.AWS_ACCESS_KEY_ID!,
        secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY!,
        endpoint: process.env.AWS_ENDPOINT!,
        bucketName: process.env.AWS_BUCKET_NAME!
    },
    build: {
        timeout: parseInt(process.env.BUILD_TIMEOUT || '300000'),
        uploadDelay: parseInt(process.env.UPLOAD_DELAY || '5000')
    }
};
