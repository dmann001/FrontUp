# FrontUp Backend

> A unified deployment platform for frontend applications, inspired by Vercel. Deploy your static sites with a single API call.

FrontUp Backend is a lightweight deployment system that automates the process of cloning repositories, building projects, and serving static files. It provides a simple REST API to deploy any frontend application from a Git repository to production.

## 🚀 Features

- **Automated Deployment**: Deploy any frontend project with a single API call
- **Git Integration**: Automatically clone and build from GitHub repositories
- **Build Queue**: Background processing for multiple concurrent deployments
- **Static File Serving**: Serve built files with proper content types
- **Status Tracking**: Real-time deployment status updates via Redis
- **AWS S3 Integration**: Store and serve files from AWS S3 storage

## 🛠️ Tech Stack

- **Node.js** with TypeScript
- **Express.js** - REST API server
- **Redis** - Build queue and status tracking
- **AWS SDK** - S3 storage operations
- **Simple Git** - Git repository cloning
- **Dotenv** - Environment configuration

## 📋 Prerequisites

- Node.js (v16 or higher)
- Redis server
- AWS account with S3 access

## 🏃 Quick Start

### Installation

```bash
# Clone the repository
git clone https://github.com/dmann001/FrontUp.git
cd FrontUp

# Install dependencies
npm install
```

### Configuration

1. Create a `.env` file in the backend directory:

```env
# AWS S3 Configuration
AWS_ACCESS_KEY_ID=your_aws_access_key
AWS_SECRET_ACCESS_KEY=your_aws_secret_key
AWS_ENDPOINT=your_s3_endpoint
AWS_BUCKET_NAME=your_bucket_name

# Redis Configuration
REDIS_URL=redis://localhost:6379

# Server Configuration
PORT=3000
NODE_ENV=development
BUILD_TIMEOUT=300000
UPLOAD_DELAY=5000
```

2. Start your Redis server (if running locally):
```bash
redis-server
```

### Running the Server

```bash
# Development mode
npm run dev

# Production mode
npm run build
npm start
```

The server will start on `http://localhost:3000` (or your configured port).

## 📡 API Endpoints

### Deploy a Repository

Deploy a frontend application from a Git repository.

```bash
POST /deploy
Content-Type: application/json

{
  "repoUrl": "https://github.com/username/repository"
}
```

**Response:**
```json
{
  "id": "abc12"
}
```

Returns a unique deployment ID that you can use to track the deployment status.

### Check Deployment Status

Get the current status of a deployment.

```bash
GET /status?id=<deployment_id>
```

**Response:**
```json
{
  "status": "uploaded"
}
```

Status values:
- `uploaded` - Files are uploaded and queued for building
- `deployed` - Build completed and files are ready to serve

### Access Deployed Application

Once deployed, access your application:

```
GET http://<deployment_id>.localhost:3000
```

Serves static files from the built project.

## 🏗️ Architecture

FrontUp Backend combines three main functionalities into a unified service:

### 1. Upload Service
- Clones Git repositories
- Discovers all project files
- Uploads files to AWS S3 storage

### 2. Build Service
- Processes builds in a background queue
- Installs dependencies (`npm install`)
- Builds the project (`npm run build`)
- Stores output in AWS S3

### 3. Request Handler
- Serves static files from AWS S3
- Handles proper content types
- Provides a production-ready file server

## 📁 Project Structure

```
backend/
├── src/
│   ├── index.ts       # Main Express app and API endpoints
│   ├── utils.ts       # Utility functions (ID generation, build process)
│   ├── file.ts        # File system operations
│   ├── aws.ts         # S3 operations (upload, download, serve)
│   └── config.ts      # Configuration and environment validation
├── dist/              # Compiled JavaScript (generated)
├── output/            # Local build workspace (generated)
├── .env               # Environment configuration
├── package.json
└── tsconfig.json
```

## 🔧 Environment Variables

### Required Variables

| Variable | Description |
|----------|-------------|
| `AWS_ACCESS_KEY_ID` | AWS access key ID |
| `AWS_SECRET_ACCESS_KEY` | AWS secret access key |
| `AWS_ENDPOINT` | AWS S3 endpoint URL (e.g., s3.us-east-1.amazonaws.com) |
| `AWS_BUCKET_NAME` | AWS S3 bucket name |

### Optional Variables

| Variable | Default | Description |
|----------|---------|-------------|
| `PORT` | `3000` | Server port |
| `NODE_ENV` | `development` | Environment mode |
| `REDIS_URL` | `redis://localhost:6379` | Redis connection URL |
| `BUILD_TIMEOUT` | `300000` | Build timeout in milliseconds |
| `UPLOAD_DELAY` | `5000` | Upload delay in milliseconds |

## 🤝 How It Works

1. **Deploy Request**: Client sends a POST request with a Git repository URL
2. **Clone & Upload**: Server clones the repo and uploads all files to AWS S3
3. **Queue Processing**: Build job is added to Redis queue
4. **Background Build**: Worker process pulls jobs from queue and builds the project
5. **Status Update**: Status is updated to "deployed" when build completes
6. **File Serving**: Static files are served from AWS S3 to end users


## 🙏 Acknowledgments

Inspired by Vercel's deployment workflow, FrontUp simplifies the deployment process for static frontend applications.
