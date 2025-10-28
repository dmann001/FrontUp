import express from "express";
import cors from "cors";
import simpleGit from "simple-git";
import { generate } from "./utils";
import { getAllFiles } from "./file";
import path from "path";
import { uploadFile, downloadS3Folder, copyFinalDist, getObject } from "./aws";
import { createClient, commandOptions } from "redis";
import { buildProject } from "./utils";
import { validateConfig, config } from "./config";
// Validate configuration on startup
validateConfig();
// Redis clients
const publisher = createClient({
    url: config.redisUrl});
publisher.connect();

const subscriber = createClient({
    url: config.redisUrl});
subscriber.connect();

const app = express();
app.use(cors());
app.use(express.json());

// Create output directory if it doesn't exist
const outputDir = path.join(__dirname, "output");
if (!require('fs').existsSync(outputDir)) {
    require('fs').mkdirSync(outputDir, { recursive: true });
}

// Upload and Deploy endpoint
app.post("/deploy", async (req, res) => {
    try {
        const repoUrl = req.body.repoUrl;
        const id = generate(); // Generate unique ID
        // Clone repository
        await simpleGit().clone(repoUrl, path.join(__dirname, `output/${id}`));
        // Get all files and upload to S3
        const files = getAllFiles(path.join(__dirname, `output/${id}`));
        files.forEach(async file => {
            await uploadFile(file.slice(__dirname.length + 1), file);
        });
        // Wait a bit for uploads to complete
        await new Promise((resolve) => setTimeout(resolve, config.build.uploadDelay));
        // Add to build queue
        publisher.lPush("build-queue", id);
        publisher.hSet("status", id, "uploaded");
        res.json({
            id: id
        });
    } catch (error) {
        console.error("Deploy error:", error);
        res.status(500).json({ error: "Deployment failed" });
    }
});

// Status endpoint
app.get("/status", async (req, res) => {
    try {
        const id = req.query.id;
        const response = await subscriber.hGet("status", id as string);
        res.json({
            status: response
        });
    } catch (error) {
        console.error("Status error:", error);
        res.status(500).json({ error: "Status check failed" });
    }
});

// Serve static files (Request Handler functionality)
app.get("/*", async (req, res) => {
    try {
        // Extract ID from hostname (e.g., id.100xdevs.com)
        const host = req.hostname;
        const id = host.split(".")[0];
        const filePath = req.path;

        // Get file from S3
        const contents = await getObject(`dist/${id}${filePath}`);
        
        // Set appropriate content type
        const type = filePath.endsWith("html") ? "text/html" : 
                    filePath.endsWith("css") ? "text/css" : 
                    filePath.endsWith("js") ? "application/javascript" :
                    "application/octet-stream";
        
        res.set("Content-Type", type);
        res.send(contents.Body);
    } catch (error) {
        console.error("Serve error:", error);
        res.status(404).json({ error: "File not found" });
    }
});

// Build queue processor (Deploy Service functionality)
async function processBuildQueue() {
    while (true) {
        try {
            const res = await subscriber.brPop(
                commandOptions({ isolated: true }),
                'build-queue',
                0
            );
            
            if (res && res.element) {
                const id = res.element;
                console.log(`Processing build for ID: ${id}`);
                
                // Download files from S3
                await downloadS3Folder(`output/${id}`);
                
                // Build the project
                await buildProject(id);
                
                // Copy final dist to S3
                copyFinalDist(id);
                
                // Update status
                publisher.hSet("status", id, "deployed");
                console.log(`Build completed for ID: ${id}`);
            }
        } catch (error) {
            console.error("Build queue processing error:", error);
            // Wait before retrying
            await new Promise(resolve => setTimeout(resolve, 5000));
        }
    }
}

// Start the server
app.listen(config.port, () => {
    console.log(`FrontUp backend server running on port ${config.port}`);
    console.log(`Environment: ${config.nodeEnv}`);
    console.log("Available endpoints:");
    console.log("- POST /deploy - Deploy a repository");
    console.log("- GET /status?id=<id> - Check deployment status");
    console.log("- GET /* - Serve static files");
});

// Start build queue processor
processBuildQueue().catch(console.error);
