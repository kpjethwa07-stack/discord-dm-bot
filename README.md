# Discord DM Bot

A Discord bot that lets an authorized user DM all members with a specific role via the `/dmmembers` slash command.

## Setup

### Prerequisites
- Node.js 18+
- A Discord bot token from the [Discord Developer Portal](https://discord.com/developers/applications)

### Environment Variables
| Variable | Description |
|---|---|
| `DISCORD_BOT_TOKEN` | Your bot token from Discord Developer Portal |
| `DISCORD_AUTHORIZED_USER_ID` | Discord user ID allowed to use the `/dmmembers` command |

### Discord Developer Portal Setup
1. Go to [Discord Developer Portal](https://discord.com/developers/applications)
2. Select your application → **Bot** section
3. Enable **SERVER MEMBERS INTENT** (required to fetch guild members)
4. Enable **MESSAGE CONTENT INTENT** (if you plan to read messages)
5. Copy your **Bot Token**

### Invite URL
Use this URL pattern to invite your bot (replace `YOUR_CLIENT_ID`):
```
https://discord.com/api/oauth2/authorize?client_id=YOUR_CLIENT_ID&permissions=2048&scope=bot%20applications.commands
```

## Running Locally
```bash
npm install
DISCORD_BOT_TOKEN=your_token DISCORD_AUTHORIZED_USER_ID=your_id npm start
```

## Deploy to Railway
See the deployment guide for step-by-step instructions.
