const fs = require('fs').promises;
const path = require('path');

class Storage {
    constructor(config) {
        this.config = config;
        this.lastCheckPath = path.join(__dirname, config.storage.lastCheckFile);
        this.logPath = path.join(__dirname, config.storage.logFile);
    }

    /**
     * Load the last check data
     * @returns {Promise<Object|null>} Last check data or null if doesn't exist
     */
    async loadLastCheck() {
        try {
            const data = await fs.readFile(this.lastCheckPath, 'utf8');
            return JSON.parse(data);
        } catch (error) {
            if (error.code === 'ENOENT') {
                return null; // File doesn't exist yet
            }
            throw error;
        }
    }

    /**
     * Save the current check data
     * @param {Object} checkData - Data to save
     */
    async saveLastCheck(checkData) {
        const data = JSON.stringify(checkData, null, 2);
        await fs.writeFile(this.lastCheckPath, data, 'utf8');
    }

    /**
     * Append to log file
     * @param {string} message - Log message
     */
    async log(message) {
        const timestamp = new Date().toISOString();
        const logEntry = `[${timestamp}] ${message}\n`;

        try {
            await fs.appendFile(this.logPath, logEntry, 'utf8');
            console.log(logEntry.trim());
        } catch (error) {
            console.error('Failed to write to log:', error);
        }
    }

    /**
     * Get recent log entries
     * @param {number} lines - Number of recent lines to retrieve
     * @returns {Promise<string>} Recent log entries
     */
    async getRecentLogs(lines = 50) {
        try {
            const data = await fs.readFile(this.logPath, 'utf8');
            const allLines = data.split('\n').filter(line => line.trim());
            const recentLines = allLines.slice(-lines);
            return recentLines.join('\n');
        } catch (error) {
            if (error.code === 'ENOENT') {
                return 'No logs yet.';
            }
            throw error;
        }
    }

    /**
     * Check if status has changed
     * @param {string} currentStatus - Current recruitment status
     * @returns {Promise<Object>} { changed: boolean, previousStatus: string|null }
     */
    async hasStatusChanged(currentStatus) {
        const lastCheck = await this.loadLastCheck();

        if (!lastCheck) {
            return { changed: false, previousStatus: null };
        }

        return {
            changed: lastCheck.status !== currentStatus,
            previousStatus: lastCheck.status
        };
    }
}

module.exports = Storage;
