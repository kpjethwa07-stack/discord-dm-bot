import {
  Client,
  GatewayIntentBits,
  Events,
  SlashCommandBuilder,
  REST,
  Routes,
  ChatInputCommandInteraction,
  ModalSubmitInteraction,
  GuildMember,
  ModalBuilder,
  TextInputBuilder,
  TextInputStyle,
  ActionRowBuilder,
} from "discord.js";
import { logger } from "./lib/logger";

const TOKEN = process.env["DISCORD_BOT_TOKEN"];
const AUTHORIZED_USER_ID = process.env["DISCORD_AUTHORIZED_USER_ID"];

function isAuthorized(
  interaction: ChatInputCommandInteraction | ModalSubmitInteraction
): boolean {
  const member = interaction.member as GuildMember | null;
  return (
    interaction.user.id === AUTHORIZED_USER_ID! ||
    (member?.roles.cache.has(AUTHORIZED_USER_ID!) ?? false)
  );
}

async function sendDMs(
  interaction: ModalSubmitInteraction,
  roleId: string,
  message: string
) {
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
  } catch {
    await interaction.editReply(
      "Failed to fetch guild members. Make sure the bot has the **Server Members Intent** enabled."
    );
    return;
  }

  const targets = members.filter(
    (m: GuildMember) => m.roles.cache.has(roleId) && !m.user.bot
  );

  if (targets.size === 0) {
    await interaction.editReply(
      `No members found with the role **${roleName}**.`
    );
    return;
  }

  let sent = 0;
  let failed = 0;
  const failedUsers: string[] = [];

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
        // both methods failed
      }
    }
    if (delivered) {
      sent++;
    } else {
      failed++;
      failedUsers.push(`${member.user.username} (${member.user.id})`);
    }
  }

  let reply = `Done! Sent DMs to **${sent}** member(s) with role **${roleName}**.`;
  if (failed > 0) {
    reply += `\n\nFailed to DM **${failed}** member(s) (they may have DMs disabled):\n${failedUsers.join("\n")}`;
  }

  await interaction.editReply(reply);
}

export function startDiscordBot() {
  if (!TOKEN) {
    logger.warn("DISCORD_BOT_TOKEN not set — Discord bot will not start.");
    return;
  }
  if (!AUTHORIZED_USER_ID) {
    logger.warn(
      "DISCORD_AUTHORIZED_USER_ID not set — Discord bot will not start."
    );
    return;
  }

  const client = new Client({
    intents: [
      GatewayIntentBits.Guilds,
      GatewayIntentBits.GuildMembers,
      GatewayIntentBits.DirectMessages,
    ],
  });

  const commands = [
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

  async function registerCommands(guildId: string) {
    const rest = new REST({ version: "10" }).setToken(TOKEN!);
    const clientUser = client.user;
    if (!clientUser) throw new Error("Client not ready");
    await rest.put(Routes.applicationGuildCommands(clientUser.id, guildId), {
      body: commands,
    });
    logger.info({ guildId }, "Slash commands registered");
  }

  client.once(Events.ClientReady, async (readyClient) => {
    logger.info({ tag: readyClient.user.tag }, "Discord bot logged in");
    for (const [guildId] of readyClient.guilds.cache) {
      try {
        await registerCommands(guildId);
      } catch (err) {
        logger.error({ err, guildId }, "Failed to register commands");
      }
    }
  });

  client.on(Events.GuildCreate, async (guild) => {
    try {
      await registerCommands(guild.id);
    } catch (err) {
      logger.error({ err, guildId: guild.id }, "Failed to register commands for new guild");
    }
  });

  client.on(Events.InteractionCreate, async (interaction) => {
    if (
      interaction.isChatInputCommand() &&
      interaction.commandName === "dmmembers"
    ) {
      const i = interaction as ChatInputCommandInteraction;
      if (!isAuthorized(i)) {
        await i.reply({
          content: "You are not authorized to use this command.",
          ephemeral: true,
        });
        return;
      }

      const role = i.options.getRole("role", true);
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
        new ActionRowBuilder<TextInputBuilder>().addComponents(messageInput)
      );

      await i.showModal(modal);
      return;
    }

    if (
      interaction.isModalSubmit() &&
      interaction.customId.startsWith("dmmembers_modal:")
    ) {
      const i = interaction as ModalSubmitInteraction;
      if (!isAuthorized(i)) {
        await i.reply({
          content: "You are not authorized to use this command.",
          ephemeral: true,
        });
        return;
      }
      const roleId = i.customId.split(":")[1];
      const message = i.fields.getTextInputValue("message_input");
      await sendDMs(i, roleId, message);
    }
  });

  client.login(TOKEN);
}
