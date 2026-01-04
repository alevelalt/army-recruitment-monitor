# Gmail Setup Guide for Email Notifications

To enable email notifications, you need to create a **Google App Password** for security.

## 📧 Step-by-Step Setup

### Step 1: Enable 2-Factor Authentication (if not already enabled)

1. Go to https://myaccount.google.com/security
2. Under "Signing in to Google", click **2-Step Verification**
3. Follow the prompts to set it up

### Step 2: Create an App Password

1. Go to https://myaccount.google.com/apppasswords
   - Or: Google Account → Security → 2-Step Verification → App passwords (at the bottom)

2. Click **"Select app"** → Choose **"Other (Custom name)"**

3. Enter a name: `Army Recruitment Monitor`

4. Click **"Generate"**

5. Google will show you a **16-character password** (example: `xxxx xxxx xxxx xxxx`)
   - Copy this password immediately!
   - You won't be able to see it again

### Step 3: Update config.json

1. Open: `C:\Users\postg\OneDrive\Desktop\app\config.json`

2. Find the `"password"` field under `email`:
   ```json
   "password": "YOUR_APP_PASSWORD_HERE"
   ```

3. Replace `YOUR_APP_PASSWORD_HERE` with your 16-character app password:
   ```json
   "password": "xxxx xxxx xxxx xxxx"
   ```
   
   ⚠️ Keep the spaces in the password!

4. **Save** the file

### Step 4: Test Email Notification

To test if email works, you can temporarily change the status detection or run:

```powershell
cd C:\Users\postg\OneDrive\Desktop\app
node monitor.js check
```

## 📋 Current Configuration

Your config is set to:
- **From**: postgre123@gmail.com
- **To**: hiqmiah@gmail.com
- **Only send email when**: Recruitment opens ✅

## 🔒 Security Notes

- ✅ App passwords are safer than your real password
- ✅ You can revoke app passwords anytime from your Google Account
- ❌ Never share your app password
- ✅ Store it only in `config.json`

## 🐛 Troubleshooting

**"Invalid login" error?**
- Make sure you copied the full 16-character password
- Check that 2-Step Verification is enabled
- Try creating a new app password

**No email received?**
- Check your spam/junk folder
- Verify `postgre123@gmail.com` credentials are correct
- Check logs: `node monitor.js logs`

**Email only sent when recruitment opens?**
- ✅ This is intentional! You'll only get emails when status changes to "open"
- Desktop notifications work for all checks

---

**Once you add the app password, you're all set!** You'll receive an email at hiqmiah@gmail.com when Commonwealth recruitment opens. 📧
