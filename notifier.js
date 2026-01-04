const notifier = require('node-notifier');
const nodemailer = require('nodemailer');
const path = require('path');

class Notifier {
    constructor(config) {
        this.config = config;
    }

    /**
     * Send desktop notification
     * @param {string} title - Notification title
     * @param {string} message - Notification message
     */
    async sendDesktopNotification(title, message) {
        if (!this.config.notifications.desktop) {
            return;
        }

        return new Promise((resolve, reject) => {
            notifier.notify(
                {
                    title: title,
                    message: message,
                    icon: path.join(__dirname, 'icon.png'), // Optional icon
                    sound: true,
                    wait: true,
                    timeout: 30 // Show for 30 seconds
                },
                (err, response) => {
                    if (err) {
                        console.error('Desktop notification error:', err);
                        reject(err);
                    } else {
                        console.log(`[${new Date().toISOString()}] Desktop notification sent`);
                        resolve(response);
                    }
                }
            );
        });
    }

    /**
     * Send email notification
     * @param {string} subject - Email subject
     * @param {string} body - Email body
     * @param {boolean} forceAlways - Force send even if onlyWhenOpen is set
     */
    async sendEmailNotification(subject, body, forceAlways = false) {
        if (!this.config.notifications.email.enabled) {
            return;
        }

        try {
            const transporter = nodemailer.createTransport({
                service: this.config.notifications.email.service,
                auth: {
                    user: this.config.notifications.email.from,
                    pass: this.config.notifications.email.password
                }
            });

            const info = await transporter.sendMail({
                from: this.config.notifications.email.from,
                to: this.config.notifications.email.to,
                subject: subject,
                text: body,
                html: `<div style="font-family: Arial, sans-serif;">
                 <h2 style="color: #2e7d32;">${subject}</h2>
                 <p>${body.replace(/\n/g, '<br>')}</p>
                 <hr>
                 <p style="color: #666; font-size: 12px;">
                   Automated notification from Army Recruitment Monitor
                 </p>
               </div>`
            });

            console.log(`[${new Date().toISOString()}] Email sent: ${info.messageId}`);
            return info;

        } catch (error) {
            console.error('Email notification error:', error.message);
            throw error;
        }
    }

    /**
     * Send notification through all enabled channels
     * @param {string} status - Current recruitment status
     * @param {string} previousStatus - Previous recruitment status
     */
    async notifyStatusChange(status, previousStatus) {
        const title = '🎖️ Army Commonwealth Recruitment Update!';
        let message = '';

        if (status === 'open') {
            message = `✅ COMMONWEALTH RECRUITMENT IS NOW OPEN!\n\n` +
                `The British Army is now accepting applications from Commonwealth citizens.\n\n` +
                `Visit: https://jobs.army.mod.uk/how-to-join/can-i-apply/nationality/\n\n` +
                `Previous status: ${previousStatus}\n` +
                `Detected at: ${new Date().toLocaleString()}`;
        } else if (status === 'closed' && previousStatus === 'open') {
            message = `❌ Commonwealth recruitment has closed.\n\n` +
                `The application window is no longer accepting applications.\n\n` +
                `Detected at: ${new Date().toLocaleString()}`;
        } else {
            message = `ℹ️ Status changed from "${previousStatus}" to "${status}".\n\n` +
                `Check the website: https://jobs.army.mod.uk/how-to-join/can-i-apply/nationality/\n\n` +
                `Detected at: ${new Date().toLocaleString()}`;
        }

        // Send desktop notification
        try {
            await this.sendDesktopNotification(title, message);
        } catch (error) {
            console.error('Failed to send desktop notification:', error);
        }

        // Send email notification only when recruitment opens
        if (status === 'open') {
            try {
                await this.sendEmailNotification(title, message, true);
            } catch (error) {
                console.error('Failed to send email notification:', error);
            }
        }
    }

    /**
     * Send notification with current status (even if unchanged)
     * @param {string} status - Current recruitment status
     */
    async notifyCurrentStatus(status) {
        let title = '';
        let message = '';

        if (status === 'open') {
            title = '✅ Commonwealth Recruitment OPEN';
            message = `The British Army IS CURRENTLY ACCEPTING applications from Commonwealth citizens.\n\n` +
                `You can apply now!\n\n` +
                `Visit: https://jobs.army.mod.uk/how-to-join/can-i-apply/nationality/\n\n` +
                `Checked at: ${new Date().toLocaleString()}`;
        } else if (status === 'closed') {
            title = '❌ Commonwealth Recruitment CLOSED';
            message = `Commonwealth recruitment is currently CLOSED.\n\n` +
                `The British Army is NOT accepting applications from Commonwealth citizens at this time.\n\n` +
                `You will be notified when it opens.\n\n` +
                `Checked at: ${new Date().toLocaleString()}`;
        } else {
            title = 'ℹ️ Commonwealth Recruitment Status';
            message = `Status: ${status}\n\n` +
                `Check the website: https://jobs.army.mod.uk/how-to-join/can-i-apply/nationality/\n\n` +
                `Checked at: ${new Date().toLocaleString()}`;
        }

        // Send desktop notification
        try {
            await this.sendDesktopNotification(title, message);
        } catch (error) {
            console.error('Failed to send desktop notification:', error);
        }

        // Don't send email for regular checks (only send when status changes to open)
    }

    /**
     * Send error notification
     * @param {string} errorMessage - Error message to send
     */
    async notifyError(errorMessage) {
        const title = '⚠️ Army Monitor Error';
        const message = `An error occurred while checking the recruitment page:\n\n${errorMessage}\n\nTime: ${new Date().toLocaleString()}`;

        try {
            await this.sendDesktopNotification(title, message);
        } catch (error) {
            console.error('Failed to send error notification:', error);
        }
    }
}

module.exports = Notifier;
