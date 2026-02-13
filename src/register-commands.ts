import { REST, Routes } from 'discord.js';
import dotenv from 'dotenv';
import { getCommandsData } from './commands';

// Load environment variables
dotenv.config();

const DISCORD_TOKEN = process.env.DISCORD_TOKEN;
const DISCORD_CLIENT_ID = process.env.DISCORD_CLIENT_ID;
const DISCORD_GUILD_ID = process.env.DISCORD_GUILD_ID;

if (!DISCORD_TOKEN || !DISCORD_CLIENT_ID) {
  console.error('❌ DISCORD_TOKEN and DISCORD_CLIENT_ID are required');
  process.exit(1);
}

const commands = getCommandsData();
const rest = new REST().setToken(DISCORD_TOKEN);

async function registerCommands() {
  try {
    console.log(`🔄 Registering ${commands.length} slash commands...`);

    if (DISCORD_GUILD_ID) {
      // Guild-specific registration (instant, good for development)
      await rest.put(
        Routes.applicationGuildCommands(DISCORD_CLIENT_ID!, DISCORD_GUILD_ID),
        { body: commands }
      );
      console.log(`✅ Registered commands for guild ${DISCORD_GUILD_ID}`);
    } else {
      // Global registration (can take up to 1 hour to propagate)
      await rest.put(
        Routes.applicationCommands(DISCORD_CLIENT_ID!),
        { body: commands }
      );
      console.log('✅ Registered global commands (may take up to 1 hour to propagate)');
    }

    console.log('Commands registered:');
    commands.forEach(cmd => {
      console.log(`  - /${cmd.name}: ${cmd.description}`);
    });
  } catch (error) {
    console.error('❌ Failed to register commands:', error);
    process.exit(1);
  }
}

registerCommands();
