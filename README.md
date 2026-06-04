<p align="center">
  <img src="https://img.shields.io/badge/Node.js-18%2B-339933?logo=nodedotjs&logoColor=white" alt="Node">
  <img src="https://img.shields.io/badge/Discord.js-v14-5865F2?logo=discord&logoColor=white" alt="Discord.js">
  <img src="https://img.shields.io/badge/license-MIT-blue" alt="License">
  <img src="https://img.shields.io/badge/platform-Windows%20Service-0078D4?logo=windows&logoColor=white" alt="Windows">
  <img src="https://img.shields.io/badge/made%20by-Kaushal%20Jethwa-ff69b4" alt="Kaushal Jethwa">
</p>

<h1 align="center">
  ⚡ Discord DM Bot ⚡
</h1>

<p align="center">
  <b>One slash command → DM every member of a role instantly.</b><br>
  <i>Bulletin broadcasting. Role-wide announcements. Server-wide pings without the spam.</i>
</p>

<p align="center">
  <code>/dmmembers @Role</code> &nbsp;·&nbsp; Modal compose &nbsp;·&nbsp; Bulk DM &nbsp;·&nbsp; 24/7 Windows Service
</p>

<hr>

<h2>🚀 What It Does</h2>

<table>
<tr>
  <td width="50%">
    <h3>🎯 Role-Targeted DMs</h3>
    Pick any role. Every non-bot member wearing it gets your message in their DMs. <b>No channel clutter.</b>
  </td>
  <td width="50%">
    <h3>🔐 Locked Down</h3>
    Only <i>you</i> (or a role you designate) can invoke the command. Your bot, your rules.
  </td>
</tr>
<tr>
  <td>
    <h3>📝 Modal Compose</h3>
    A clean Discord modal pops up when you run the command — type your message right there, hit submit, and it's done.
  </td>
  <td>
    <h3>🔄 Smart Retry</h3>
    If a user has DMs disabled, the bot tries via DM channel creation. Falls back gracefully with a report.
  </td>
</tr>
</table>

<h2>✨ Features</h2>

<ul>
  <li>✅ <b>Single slash command</b> — <code>/dmmembers role:@Role</code></li>
  <li>✅ <b>Rich modal</b> for message composition</li>
  <li>✅ <b>Excludes bots</b> automatically</li>
  <li>✅ <b>Delivery report</b> — see exactly who got it and who didn't</li>
  <li>✅ <b>Windows Service</b> — runs 24/7, boots with your PC, auto-restarts on crash</li>
  <li>✅ <b>Graceful shutdown</b> on SIGTERM / SIGINT</li>
  <li>✅ <b>TypeScript + JavaScript</b> — both flavors included</li>
</ul>

<h2>📦 Prerequisites</h2>

<ul>
  <li>Node.js 18+</li>
  <li>A Discord bot token from the <a href="https://discord.com/developers/applications">Developer Portal</a></li>
  <li>Windows (for service mode) or any OS (for standard mode)</li>
</ul>

<h2>🔧 Setup</h2>

<h3>1. Developer Portal</h3>
<ol>
  <li>Go to <a href="https://discord.com/developers/applications">Discord Developer Portal</a></li>
  <li>Your application → <b>Bot</b> → Enable <b>SERVER MEMBERS INTENT</b></li>
  <li>Copy your <b>Bot Token</b></li>
</ol>

<h3>2. Environment Variables</h3>

<table>
<tr>
  <th>Variable</th>
  <th>What it is</th>
</tr>
<tr>
  <td><code>DISCORD_BOT_TOKEN</code></td>
  <td>Your bot token from the Developer Portal</td>
</tr>
<tr>
  <td><code>DISCORD_AUTHORIZED_USER_ID</code></td>
  <td>Your Discord user ID (or a role ID) — only this can run <code>/dmmembers</code></td>
</tr>
</table>

<h3>3. Invite URL</h3>

<pre>
https://discord.com/api/oauth2/authorize?client_id=YOUR_CLIENT_ID&permissions=2048&scope=bot%20applications.commands
</pre>

<p>Replace <code>YOUR_CLIENT_ID</code> with your app's client ID. The <code>applications.commands</code> scope registers slash commands automatically.</p>

<h2>🏃 Running</h2>

<h3>🐳 Standard Mode (any OS)</h3>

<pre>
npm install
set DISCORD_BOT_TOKEN=your_token_here
set DISCORD_AUTHORIZED_USER_ID=your_id_here
node index.js
</pre>

<p>Or one-liner:</p>
<pre>
DISCORD_BOT_TOKEN=xxx DISCORD_AUTHORIZED_USER_ID=yyy node index.js
</pre>

<h3>🪟 Windows Service Mode (24/7 background)</h3>

<pre>
npm install
node install-service.js
</pre>

<p>The bot will:</p>
<ul>
  <li>🔁 Auto-start on boot</li>
  <li>🔄 Auto-restart if it crashes</li>
  <li>🕵️ Run silently in the background</li>
  <li>🛑 Uninstall with <code>node uninstall-service.js</code></li>
</ul>

<h2>🎮 Usage</h2>

<pre>
/dmmembers role:@Everyone
</pre>

<p>A modal opens. Type your message. Submit. Done.</p>

<p align="center">
  <i>Every member with that role gets your message in their DMs. You get a delivery report.</i>
</p>

<h2>📁 Project Structure</h2>

<pre>
Dc2/
├── index.js              # Entry point (JavaScript)
├── discord-bot.ts        # TypeScript version
├── package.json
├── install-service.js    # Windows service installer
├── uninstall-service.js  # Windows service uninstaller
├── daemon/
│   └── discorddmbot.xml  # Windows service config
└── node_modules/
</pre>

<h2>☁️ Deploy to Railway</h2>

<p>This bot is <b>Railway-ready</b>. Set the two environment variables in your Railway dashboard and deploy <code>index.js</code> as the start command.</p>

<hr>

<p align="center">
  <sub>Built with ❤️ by <b>Kaushal Jethwa</b> · discord.js · Node.js · node-windows</sub>
</p>
