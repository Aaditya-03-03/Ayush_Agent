import { spawn } from 'child_process';
import path from 'path';
import { fileURLToPath } from 'url';
import { existsSync } from 'fs';
import dotenv from 'dotenv';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

class PythonAgentService {
    constructor() {
        // Python executable path (from virtual environment)
        // Clean the path by removing quotes and whitespace
        let pythonPath = process.env.PYTHON_EXECUTABLE || 'python';
        pythonPath = pythonPath.trim().replace(/^["']|["']$/g, '');

        // If a specific path is provided, check if it exists
        // Otherwise, use 'python' which should work if Python is in PATH
        if (pythonPath && pythonPath !== 'python' && pythonPath !== 'python3') {
            // Check if the path exists
            if (!existsSync(pythonPath)) {
                console.warn(`⚠️  Python path not found: ${pythonPath}, falling back to 'python'`);
                pythonPath = 'python';
            }
        }

        this.pythonPath = pythonPath;

        // Python script path
        this.scriptPath = process.env.PYTHON_SCRIPT_PATH ||
            path.join(__dirname, '../../python_agents/run_pipeline.py');
    }

    /**
     * Run the Python agent pipeline
     * @param {string} rawText - Clinical text input
     * @param {string} patientRef - Patient reference (e.g., "Patient/AY00001")
     * @param {boolean} autoPush - Whether to auto-push to ABDM
     * @returns {Promise<Object>} Pipeline result
     */
    async runPipeline(rawText, patientRef, autoPush = false) {
        return new Promise((resolve, reject) => {
            const input = JSON.stringify({
                raw_text: rawText,
                patient_ref: patientRef,
                auto_push: autoPush,
            });

            console.log(`🐍 Spawning Python process: ${this.pythonPath}`);
            console.log(`📜 Script path: ${this.scriptPath}`);

            // Spawn Python process
            const pythonProcess = spawn(this.pythonPath, [this.scriptPath], {
                env: {
                    ...process.env,
                    // Forward environment variables to Python
                    GROQ_API_KEY: process.env.GROQ_API_KEY,
                    ICD_CLIENT_ID: process.env.ICD_CLIENT_ID,
                    ICD_CLIENT_SECRET: process.env.ICD_CLIENT_SECRET,
                    ICD_TOKEN_URL: process.env.ICD_TOKEN_URL,
                    ICD_API_VERSION: process.env.ICD_API_VERSION,
                },
            });

            let stdoutData = '';
            let stderrData = '';

            // Capture stdout
            pythonProcess.stdout.on('data', (data) => {
                const output = data.toString();
                stdoutData += output;
                console.log(`[Python stdout]: ${output}`);
            });

            // Capture stderr
            pythonProcess.stderr.on('data', (data) => {
                const output = data.toString();
                stderrData += output;
                console.error(`[Python stderr]: ${output}`);
            });

            // Write input to stdin
            pythonProcess.stdin.write(input);
            pythonProcess.stdin.end();

            // Handle process completion
            pythonProcess.on('close', (code) => {
                if (code !== 0) {
                    console.error(`❌ Python process exited with code ${code}`);
                    console.error(`stderr: ${stderrData}`);

                    return reject(new Error(
                        `Pipeline execution failed with exit code ${code}: ${stderrData || 'Unknown error'}`
                    ));
                }

                try {
                    // Try to parse the last line as JSON (the result)
                    const lines = stdoutData.trim().split('\n');
                    const lastLine = lines[lines.length - 1];
                    const result = JSON.parse(lastLine);

                    console.log('✅ Pipeline completed successfully');
                    resolve(result);
                } catch (error) {
                    console.error('❌ Failed to parse Python output:', error.message);
                    console.error('stdout:', stdoutData);

                    reject(new Error(`Failed to parse pipeline result: ${error.message}`));
                }
            });

            // Handle process errors
            pythonProcess.on('error', (error) => {
                console.error('❌ Failed to spawn Python process:', error.message);
                console.error(`Python path attempted: ${this.pythonPath}`);

                let errorMessage = `Failed to start Python process: ${error.message}`;
                if (error.code === 'ENOENT') {
                    errorMessage = `Python executable not found at: ${this.pythonPath}. ` +
                        `Please ensure Python is installed and either:` +
                        `\n1. Set PYTHON_EXECUTABLE in .env to the correct path, or` +
                        `\n2. Add Python to your system PATH so 'python' command works`;
                }

                reject(new Error(errorMessage));
            });

            // Timeout after 60 seconds
            setTimeout(() => {
                if (!pythonProcess.killed) {
                    pythonProcess.kill();
                    reject(new Error('Pipeline execution timeout (60s)'));
                }
            }, 60000);
        });
    }
}

// Export singleton instance
export default new PythonAgentService();
