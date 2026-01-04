# Army Commonwealth Recruitment Monitor

Automated monitoring application that checks the British Army Commonwealth recruitment page daily and sends instant notifications when the recruitment status changes.

## 🚀 Features

- ✅ **Automated Daily Checks** - Monitors the page every day via Windows Task Scheduler
- ✅ **Instant Notifications** - Desktop alerts when Commonwealth recruitment opens
- ✅ **Change Detection** - Only notifies when status actually changes
- ✅ **Comprehensive Logging** - Keeps track of all checks and status changes
- ✅ **Email Support** - Optional email notifications (configure in `config.json`)
- ✅ **Browser Automation** - Uses Puppeteer to bypass anti-bot protections

## 📋 Requirements

- Node.js (v14 or higher)
- Windows OS (for Task Scheduler)

## 🔧 Installation

Already installed! Dependencies:
- `puppeteer` - Browser automation
- `node-notifier` - Desktop notifications
- `nodemailer` - Email notifications (optional)

## 📖 Usage

### Run Manual Check
```bash
node monitor.js check
```

### Get Current Status
```bash
node monitor.js status
```

### View Logs
```bash
node monitor.js logs
# Or specify number of lines
node monitor.js logs 50
```

## ⚙️ Configuration

Edit `config.json` to customize:

```json
{
  "notifications": {
    "desktop": true,
    "email": {
      "enabled": false,  // Set to true to enable email
      "service": "gmail",
      "from": "your-email@gmail.com",
      "to": "your-email@gmail.com",
      "password": "your-app-specific-password"
    }
  }
}
```

### Email Setup (Optional)

If you want email notifications:

1. Enable email in `config.json`: `"enabled": true`
2. For Gmail:
   - Go to https://myaccount.google.com/apppasswords
   - Create an app-specific password
   - Use that password in the config

## 🕐 Setting Up Daily Checks

See `SCHEDULER_GUIDE.md` for detailed instructions on setting up Windows Task Scheduler.

**Quick Setup:**
1. Open Task Scheduler
2. Create Basic Task
3. Name: "Army Recruitment Monitor"
4. Trigger: Daily at your preferred time
5. Action: Start a program
   - Program: `node`
   - Arguments: `monitor.js check`
   - Start in: `C:\Users\postg\OneDrive\Desktop\app`

## 📁 Generated Files

- `last_check.json` - Stores the most recent check result
- `monitor.log` - Detailed log of all checks and events

## 🔍 How It Works

1. **Scraping**: Uses Puppeteer to load the Army recruitment page
2. **Detection**: Looks for keywords like "CURRENTLY CLOSED" or "now accepting"
3. **Comparison**: Compares current status with last saved status
4. **Notification**: If status changed, sends desktop (and optionally email) notification
5. **Logging**: Records all activity in `monitor.log`

## 🎯 What You'll See

When Commonwealth recruitment opens, you'll get:
- 🔔 Desktop notification with sound
- 📧 Email (if enabled)
- 📝 Log entry with timestamp

## 🐛 Troubleshooting

**No notification received?**
- Check `monitor.log` for errors
- Run `node monitor.js status` to see current status
- Ensure Windows notifications are enabled

**Scraping errors?**
- Check your internet connection
- The website might be down temporarily
- Check logs: `node monitor.js logs`

**Email not working?**
- Verify app-specific password
- Check email service settings
- Look for errors in logs

## 📞 Support

Check the logs first:
```bash
node monitor.js logs
```

Run a test check:
```bash
node monitor.js check
```

---

**Important**: Keep this application running via Task Scheduler to ensure you don't miss when Commonwealth recruitment opens!
