# Windows Task Scheduler Setup Guide

This guide will help you set up the Army Recruitment Monitor to run automatically every day on your Windows computer.

## 📅 Recommended Schedule

**Daily at 9:00 AM** - Check once per day at a consistent time

## 🛠️ Step-by-Step Setup

### Method 1: Using Task Scheduler GUI (Recommended)

1. **Open Task Scheduler**
   - Press `Win + R`
   - Type: `taskschd.msc`
   - Press Enter

2. **Create a New Task**
   - Click "Create Basic Task..." in the right panel
   - Name: `Army Commonwealth Recruitment Monitor`
   - Description: `Daily check for British Army Commonwealth recruitment status`
   - Click "Next"

3. **Set Trigger**
   - Select "Daily"
   - Click "Next"
   - Set start date and time (e.g., 9:00 AM)
   - Recur every: `1 days`
   - Click "Next"

4. **Set Action**
   - Select "Start a program"
   - Click "Next"

5. **Configure Program**
   - Program/script: `node`
   - Add arguments: `monitor.js check`
   - Start in: `C:\Users\postg\OneDrive\Desktop\app`
   - Click "Next"

6. **Finish**
   - Review your settings
   - Check "Open the Properties dialog when I click Finish"
   - Click "Finish"

7. **Advanced Properties (Optional but Recommended)**
   - In the Properties dialog:
   - **General tab**: 
     - Check "Run whether user is logged on or not"
     - Check "Run with highest privileges"
   - **Settings tab**:
     - Check "Run task as soon as possible after a scheduled start is missed"
     - Uncheck "Stop the task if it runs longer than"
   - Click "OK"

### Method 2: Using Command Line

Open PowerShell as Administrator and run:

```powershell
$action = New-ScheduledTaskAction -Execute "node" -Argument "monitor.js check" -WorkingDirectory "C:\Users\postg\OneDrive\Desktop\app"
$trigger = New-ScheduledTaskTrigger -Daily -At 9am
$settings = New-ScheduledTaskSettingsSet -StartWhenAvailable -DontStopIfGoingOnBatteries -AllowStartIfOnBatteries
Register-ScheduledTask -TaskName "Army Commonwealth Recruitment Monitor" -Action $action -Trigger $trigger -Settings $settings -Description "Daily check for British Army Commonwealth recruitment status"
```

## ✅ Verify Setup

### Test the Task Manually

1. Open Task Scheduler
2. Find "Army Commonwealth Recruitment Monitor" in the task list
3. Right-click and select "Run"
4. You should receive a desktop notification shortly

### Check Task History

1. In Task Scheduler, select your task
2. Click the "History" tab at the bottom
3. Look for successful executions

### Check Application Logs

```powershell
cd C:\Users\postg\OneDrive\Desktop\app
node monitor.js logs
```

## 🔧 Modify Schedule

### Change Time

1. Open Task Scheduler
2. Find and right-click your task
3. Select "Properties"
4. Go to "Triggers" tab
5. Edit the trigger
6. Change the time
7. Click "OK"

### Run Multiple Times Per Day

If you want to check more frequently:

1. Properties → Triggers tab
2. Edit the Daily trigger
3. At the bottom, check "Repeat task every:"
4. Select interval (e.g., 6 hours, 12 hours)
5. Set duration to "1 day"

## 🐛 Troubleshooting

### Task Not Running?

1. **Check Task Status**
   - Open Task Scheduler
   - Find your task
   - Look at "Last Run Time" and "Last Run Result"

2. **Common Issues**:
   - `Result: 0x1` - Check Node.js path: `where node`
   - `Result: 0x2` - File not found, verify paths
   - Task didn't run - Check trigger settings

3. **Verify Node.js Path**
   ```powershell
   where node
   ```
   If the path is different, use the full path in the task action (e.g., `C:\Program Files\nodejs\node.exe`)

### No Notifications?

1. Run manual test:
   ```powershell
   cd C:\Users\postg\OneDrive\Desktop\app
   node monitor.js check
   ```

2. Check Windows notification settings:
   - Settings → System → Notifications & actions
   - Ensure notifications are enabled

3. Check logs:
   ```powershell
   node monitor.js logs
   ```

### Task Runs But No Output?

The task runs silently in the background. To see output:
- Check `monitor.log` file
- Run `node monitor.js logs` manually

## 📊 Monitor Performance

### View Last Check Time

```powershell
cd C:\Users\postg\OneDrive\Desktop\app
type last_check.json
```

### View Recent Activity

```powershell
node monitor.js logs 50
```

## 🔄 Update or Disable

### Temporarily Disable

1. Task Scheduler → Find task
2. Right-click → Disable

### Delete Task

1. Task Scheduler → Find task
2. Right-click → Delete

### Re-enable

1. Task Scheduler → Find task
2. Right-click → Enable

## 💡 Tips

- **Battery Saver**: In task settings, enable "Start the task only if the computer is on AC power" if you're on a laptop
- **Wake Computer**: Check "Wake the computer to run this task" if you want it to run even when sleeping
- **Multiple Checks**: For critical monitoring, run every 12 hours (9 AM and 9 PM)

---

**You're all set!** The monitor will now check daily and notify you immediately when Commonwealth recruitment opens. 🎖️
