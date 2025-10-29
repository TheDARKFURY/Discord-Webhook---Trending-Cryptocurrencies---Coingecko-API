# 📋 How to Get Discord Channel ID

## Step 1: Enable Developer Mode

1. Open Discord
2. Go to **User Settings** (gear icon)
3. Go to **Advanced** 
4. Turn on **Developer Mode**

## Step 2: Get Channel ID

1. **Right-click** on the channel where you want updates (e.g., `#crypto-updates`)
2. Click **"Copy Channel ID"**
3. The ID will look like: `1234567890123456789`

## Step 3: Add to .env file

Add this line to your `.env` file:
```bash
DISCORD_ALERT_CHANNEL_ID=1234567890123456789
```

## Step 4: Restart the bot

```bash
npm run dev:ts
```

## ✅ That's it!

The bot will now automatically post updates to that channel whenever changes are detected in the trending crypto list.

## 🔍 What you'll see in the channel:

- **🟢 Added coins** - New coins that appeared in trending
- **🔴 Removed coins** - Coins that left the trending list  
- **🔄 Replaced coins** - Coins that replaced others
- **📊 Updated coins** - Price/volume changes

The bot posts these updates automatically every 15 minutes when changes are detected!
