/**
 * Uninstalls the Discord DM Bot Windows Service.
 * Run with: node uninstall-service.js
 */

const path = require("path");
const { Service } = require("node-windows");

const svc = new Service({
  name: "Discord DM Bot",
  script: path.join(__dirname, "index.js"),
});

svc.on("uninstall", () => {
  console.log("✅ Service uninstalled successfully.");
  console.log("   The bot is no longer running.");
});

svc.on("error", (err) => {
  console.error("❌ Error:", err);
});

svc.uninstall();
