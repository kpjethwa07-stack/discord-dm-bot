/**
 * Installs the Discord DM Bot as a Windows Service.
 * Run this ONCE with: node install-service.js
 * 
 * The bot will then:
 *   - Start automatically when Windows boots
 *   - Restart automatically if it crashes
 *   - Run silently in the background 24/7
 */

const path = require("path");
const { Service } = require("node-windows");

const svc = new Service({
  name: "Discord DM Bot",
  description: "Discord bot that DMs members by role via /dmmembers command",
  script: path.join(__dirname, "index.js"),
  nodeOptions: [],
  env: [
    {
      name: "DISCORD_BOT_TOKEN",
      value: process.env.DISCORD_BOT_TOKEN || "REPLACE_WITH_YOUR_BOT_TOKEN",
    },
    {
      name: "DISCORD_AUTHORIZED_USER_ID",
      value: process.env.DISCORD_AUTHORIZED_USER_ID || "REPLACE_WITH_YOUR_USER_ID",
    },
  ],
  // Auto-restart on crash, with increasing delay
  wait: 2,
  grow: 0.5,
  maxRestarts: 100,
});

svc.on("install", () => {
  console.log("✅ Service installed successfully!");
  console.log("🚀 Starting the service...");
  svc.start();
});

svc.on("start", () => {
  console.log("🤖 Discord DM Bot is now running as a Windows service!");
  console.log("");
  console.log("ℹ️  The bot will:");
  console.log("   • Run silently in the background");
  console.log("   • Auto-start when Windows boots");
  console.log("   • Auto-restart if it crashes");
  console.log("");
  console.log("To uninstall later, run: node uninstall-service.js");
});

svc.on("alreadyinstalled", () => {
  console.log("⚠️  Service is already installed. Uninstall first if you want to reinstall.");
  console.log("   Run: node uninstall-service.js");
});

svc.on("error", (err) => {
  console.error("❌ Error:", err);
});

svc.install();
