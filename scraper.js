const puppeteer = require('puppeteer');
const fs = require('fs').promises;
const path = require('path');

class Scraper {
    constructor(config) {
        this.config = config;
    }

    /**
     * Scrape the Army recruitment page
     * @returns {Promise<Object>} Returns page content and status
     */
    async scrapePage() {
        let browser;
        try {
            console.log(`[${new Date().toISOString()}] Launching browser...`);

            browser = await puppeteer.launch({
                headless: 'new',
                args: ['--no-sandbox', '--disable-setuid-sandbox']
            });

            const page = await browser.newPage();

            // Set user agent to avoid detection
            await page.setUserAgent(
                'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36'
            );

            console.log(`[${new Date().toISOString()}] Navigating to ${this.config.url}...`);

            await page.goto(this.config.url, {
                waitUntil: 'networkidle2',
                timeout: 30000
            });

            // Wait a bit for dynamic content
            await new Promise(resolve => setTimeout(resolve, 2000));

            // Get the full page text
            const pageText = await page.evaluate(() => document.body.innerText);

            // Get the Commonwealth section specifically
            const commonwealthSection = await page.evaluate(() => {
                const headings = Array.from(document.querySelectorAll('h2, h3'));
                const commonwealthHeading = headings.find(h =>
                    h.textContent.includes("I'm from the Commonwealth")
                );

                if (commonwealthHeading) {
                    let content = commonwealthHeading.textContent + '\n';
                    let sibling = commonwealthHeading.nextElementSibling;

                    // Get next few elements after the heading
                    let count = 0;
                    while (sibling && count < 5) {
                        content += sibling.textContent + '\n';
                        sibling = sibling.nextElementSibling;
                        count++;
                    }

                    return content;
                }
                return null;
            });

            console.log(`[${new Date().toISOString()}] Page scraped successfully`);

            await browser.close();

            return {
                success: true,
                fullText: pageText,
                commonwealthSection: commonwealthSection || '',
                timestamp: new Date().toISOString()
            };

        } catch (error) {
            if (browser) {
                await browser.close();
            }

            console.error(`[${new Date().toISOString()}] Scraping error:`, error.message);

            return {
                success: false,
                error: error.message,
                timestamp: new Date().toISOString()
            };
        }
    }

    /**
     * Check if Commonwealth recruitment is currently closed
     * @param {string} text - Text to check
     * @returns {boolean}
     */
    isClosed(text) {
        return this.config.keywords.closed.some(keyword =>
            text.toLowerCase().includes(keyword.toLowerCase())
        );
    }

    /**
     * Check if Commonwealth recruitment is open
     * @param {string} text - Text to check
     * @returns {boolean}
     */
    isOpen(text) {
        return this.config.keywords.open.some(keyword =>
            text.toLowerCase().includes(keyword.toLowerCase())
        );
    }

    /**
     * Determine the recruitment status
     * @param {Object} scrapedData - Data from scrapePage()
     * @returns {string} 'open', 'closed', or 'unknown'
     */
    getStatus(scrapedData) {
        if (!scrapedData.success) {
            return 'error';
        }

        const textToCheck = scrapedData.commonwealthSection || scrapedData.fullText;

        if (this.isClosed(textToCheck)) {
            return 'closed';
        } else if (this.isOpen(textToCheck)) {
            return 'open';
        } else {
            return 'unknown';
        }
    }
}

module.exports = Scraper;
