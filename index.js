/**
 * Discord DM Bot — Sends DMs to all members with a specific role.
 * 
 * Environment Variables Required:
 *   DISCORD_BOT_TOKEN          — Your bot token from the Discord Developer Portal
 *   DISCORD_AUTHORIZED_USER_ID — The user ID (or role ID) allowed to use the /dmmembers command
 * 
 * Usage:
 *   /dmmembers role:@SomeRole  — Opens a modal to compose a message, then DMs every member with that role.
 */

const {
  Client,
  GatewayIntentBits,
  Events,
  SlashCommandBuilder,
  REST,
  Routes,
  ModalBuilder,
  TextInputBuilder,
  TextInputStyle,
  ActionRowBuilder,
} = require("discord.js");

// ─── Configuration ───────────────────────────────────────────────────────────
const TOKEN = process.env.DISCORD_BOT_TOKEN;
const AUTHORIZED_USER_ID = process.env.DISCORD_AUTHORIZED_USER_ID;

if (!TOKEN) {
  console.error("❌ DISCORD_BOT_TOKEN is not set. Exiting.");
  process.exit(1);
}
if (!AUTHORIZED_USER_ID) {
  console.error("❌ DISCORD_AUTHORIZED_USER_ID is not set. Exiting.");
  process.exit(1);
}

// ─── Helpers ─────────────────────────────────────────────────────────────────

/**
 * Check if the interaction user is the authorized user or has the authorized role.
 */
function isAuthorized(interaction) {
  const member = interaction.member;
  return (
    interaction.user.id === AUTHORIZED_USER_ID ||
    (member?.roles?.cache?.has(AUTHORIZED_USER_ID) ?? false)
  );
}

/**
 * Send DMs to all non-bot members with a specific role.
 */
async function sendDMs(interaction, roleId, message) {
  const guild = interaction.guild;
  if (!guild) {
    await interaction.reply({
      content: "This command can only be used inside a server.",
      ephemeral: true,
    });
    return;
  }

  await interaction.deferReply({ ephemeral: true });

  const role = guild.roles.cache.get(roleId);
  const roleName = role?.name ?? roleId;

  let members;
  try {
    members = await guild.members.fetch();
  } catch (err) {
    console.error("Failed to fetch guild members:", err);
    await interaction.editReply(
      "Failed to fetch guild members. Make sure the bot has the **Server Members Intent** enabled."
    );
    return;
  }

  const targets = members.filter(
    (m) => m.roles.cache.has(roleId) && !m.user.bot
  );

  if (targets.size === 0) {
    await interaction.editReply(
      `No members found with the role **${roleName}**.`
    );
    return;
  }

  let sent = 0;
  let failed = 0;
  const failedUsers = [];

  for (const [, member] of targets) {
    let delivered = false;
    try {
      await member.send(message);
      delivered = true;
    } catch {
      try {
        const dmChannel = await member.user.createDM();
        await dmChannel.send(message);
        delivered = true;
      } catch {
        // Both methods failed — user likely has DMs disabled
      }
    }
    if (delivered) {
      sent++;
    } else {
      failed++;
      failedUsers.push(`${member.user.username} (${member.user.id})`);
    }
  }

  let reply = `✅ Done! Sent DMs to **${sent}** member(s) with role **${roleName}**.`;
  if (failed > 0) {
    reply += `\n\n⚠️ Failed to DM **${failed}** member(s) (they may have DMs disabled):\n${failedUsers.join("\n")}`;
  }

  await interaction.editReply(reply);
}

// ─── Discord Client Setup ───────────────────────────────────────────────────
const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMembers,
    GatewayIntentBits.DirectMessages,
  ],
});

const commandData = [
  new SlashCommandBuilder()
    .setName("dmmembers")
    .setDescription(
      "DM all members with a specific role (authorized user only)"
    )
    .addRoleOption((option) =>
      option
        .setName("role")
        .setDescription("The role whose members will receive the DM")
        .setRequired(true)
    )
    .toJSON(),
];

/**
 * Register slash commands for a specific guild.
 */
async function registerCommands(guildId) {
  const rest = new REST({ version: "10" }).setToken(TOKEN);
  const clientUser = client.user;
  if (!clientUser) throw new Error("Client not ready");
  await rest.put(Routes.applicationGuildCommands(clientUser.id, guildId), {
    body: commandData,
  });
  console.log(`✅ Slash commands registered for guild ${guildId}`);
}

// ─── Events ──────────────────────────────────────────────────────────────────

client.once(Events.ClientReady, async (readyClient) => {
  console.log(`🤖 Bot logged in as ${readyClient.user.tag}`);
  console.log(`📡 Serving ${readyClient.guilds.cache.size} guild(s)`);

  for (const [guildId] of readyClient.guilds.cache) {
    try {
      await registerCommands(guildId);
    } catch (err) {
      console.error(`Failed to register commands for guild ${guildId}:`, err);
    }
  }
});

client.on(Events.GuildCreate, async (guild) => {
  try {
    await registerCommands(guild.id);
  } catch (err) {
    console.error(
      `Failed to register commands for new guild ${guild.id}:`,
      err
    );
  }
});

client.on(Events.InteractionCreate, async (interaction) => {
  // ── Slash Command: /dmmembers ──
  if (
    interaction.isChatInputCommand() &&
    interaction.commandName === "dmmembers"
  ) {
    if (!isAuthorized(interaction)) {
      await interaction.reply({
        content: "🚫 You are not authorized to use this command.",
        ephemeral: true,
      });
      return;
    }

    const role = interaction.options.getRole("role", true);
    const modal = new ModalBuilder()
      .setCustomId(`dmmembers_modal:${role.id}`)
      .setTitle(`DM members with role: ${role.name}`);

    const messageInput = new TextInputBuilder()
      .setCustomId("message_input")
      .setLabel("Message")
      .setStyle(TextInputStyle.Paragraph)
      .setPlaceholder("Type your message here...\nShift+Enter for a new line.")
      .setMinLength(1)
      .setMaxLength(2000)
      .setRequired(true);

    modal.addComponents(
      new ActionRowBuilder().addComponents(messageInput)
    );

    await interaction.showModal(modal);
    return;
  }

  // ── Modal Submit: dmmembers_modal ──
  if (
    interaction.isModalSubmit() &&
    interaction.customId.startsWith("dmmembers_modal:")
  ) {
    if (!isAuthorized(interaction)) {
      await interaction.reply({
        content: "🚫 You are not authorized to use this command.",
        ephemeral: true,
      });
      return;
    }
    const roleId = interaction.customId.split(":")[1];
    const message = interaction.fields.getTextInputValue("message_input");
    await sendDMs(interaction, roleId, message);
  }
});

// ─── Graceful Shutdown ───────────────────────────────────────────────────────
process.on("SIGTERM", () => {
  console.log("🛑 Received SIGTERM, shutting down gracefully...");
  client.destroy();
  process.exit(0);
});

process.on("SIGINT", () => {
  console.log("🛑 Received SIGINT, shutting down gracefully...");
  client.destroy();
  process.exit(0);
});

// ─── Start ───────────────────────────────────────────────────────────────────
console.log("🚀 Starting Discord DM Bot...");
client.login(TOKEN);
