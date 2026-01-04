const fs = require('fs').promises;
const path = require('path');
const Scraper = require('./scraper');
const Notifier = require('./notifier');
const Storage = require('./storage');

class Monitor {
    constructor(configPath = './config.json') {
        this.configPath = configPath;
        this.config = null;
        this.scraper = null;
        this.notifier = null;
        this.storage = null;
    }

    /**
     * Initialize the monitor
     */
    async init() {
        // Load configuration
        const configData = await fs.readFile(this.configPath, 'utf8');
        this.config = JSON.parse(configData);

        // Initialize modules
        this.scraper = new Scraper(this.config);
        this.notifier = new Notifier(this.config);
        this.storage = new Storage(this.config);

        await this.storage.log('=== Monitor Initialized ===');
    }

    /**
     * Run a single check
     */
    async runCheck() {
        try {
            await this.storage.log('Starting recruitment status check...');

            // Scrape the page
            const scrapedData = await this.scraper.scrapePage();

            if (!scrapedData.success) {
                await this.storage.log(`ERROR: Scraping failed - ${scrapedData.error}`);
                await this.notifier.notifyError(scrapedData.error);
                return;
            }

            // Determine current status
            const currentStatus = this.scraper.getStatus(scrapedData);
            await this.storage.log(`Current status: ${currentStatus}`);

            // Check if status has changed
            const { changed, previousStatus } = await this.storage.hasStatusChanged(currentStatus);

            if (changed) {
                await this.storage.log(`STATUS CHANGED: ${previousStatus} -> ${currentStatus}`);
                await this.notifier.notifyStatusChange(currentStatus, previousStatus);
            } else {
                await this.storage.log(`No change detected. Status remains: ${currentStatus}`);
                // Still notify with current status
                await this.notifier.notifyCurrentStatus(currentStatus);
            }

            // Save current check data
            await this.storage.saveLastCheck({
                status: currentStatus,
                timestamp: scrapedData.timestamp,
                commonwealthSection: scrapedData.commonwealthSection
            });

            await this.storage.log('Check completed successfully');

        } catch (error) {
            await this.storage.log(`ERROR: ${error.message}`);
            console.error('Monitor error:', error);
            await this.notifier.notifyError(error.message);
        }
    }

    /**
     * Get current status without checking for changes
     */
    async getStatus() {
        const scrapedData = await this.scraper.scrapePage();

        if (!scrapedData.success) {
            return {
                success: false,
                error: scrapedData.error
            };
        }

        const status = this.scraper.getStatus(scrapedData);
        const lastCheck = await this.storage.loadLastCheck();

        return {
            success: true,
            currentStatus: status,
            lastCheck: lastCheck,
            commonwealthSection: scrapedData.commonwealthSection
        };
    }

    /**
     * Display recent logs
     */
    async showLogs(lines = 20) {
        const logs = await this.storage.getRecentLogs(lines);
        console.log('\n=== Recent Logs ===');
        console.log(logs);
        console.log('===================\n');
    }
}

// Main execution
async function main() {
    const monitor = new Monitor();
    await monitor.init();

    // Check command line arguments
    const args = process.argv.slice(2);
    const command = args[0];

    if (command === 'check') {
        // Run a single check
        await monitor.runCheck();
    } else if (command === 'status') {
        // Get current status
        const status = await monitor.getStatus();
        console.log('\n=== Current Status ===');
        console.log(JSON.stringify(status, null, 2));
        console.log('======================\n');
    } else if (command === 'logs') {
        // Show logs
        const lines = parseInt(args[1]) || 20;
        await monitor.showLogs(lines);
    } else {
        console.log('Army Commonwealth Recruitment Monitor');
        console.log('\nUsage:');
        console.log('  node monitor.js check      - Run a single check');
        console.log('  node monitor.js status     - Get current status');
        console.log('  node monitor.js logs [n]   - Show last n log entries (default: 20)');
    }

    process.exit(0);
}

// Run if called directly
if (require.main === module) {
    main().catch(error => {
        console.error('Fatal error:', error);
        process.exit(1);
    });
}

module.exports = Monitor;
