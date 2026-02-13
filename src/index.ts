import { Client, GatewayIntentBits, Events } from 'discord.js';
import dotenv from 'dotenv';
import { commands } from './commands';
import { startPriceAlerts } from './services/price-alerts';

// Load environment variables
dotenv.config();

const DISCORD_TOKEN = process.env.DISCORD_TOKEN;
const PRICE_ALERT_CHANNEL_ID = process.env.PRICE_ALERT_CHANNEL_ID;
const PRICE_ALERT_INTERVAL = parseInt(process.env.PRICE_ALERT_INTERVAL || '300000', 10);
const PRICE_ALERT_THRESHOLD = parseFloat(process.env.PRICE_ALERT_THRESHOLD || '5');

if (!DISCORD_TOKEN) {
  console.error('❌ DISCORD_TOKEN is required in environment variables');
  process.exit(1);
}

// Create Discord client
const client = new Client({
  intents: [GatewayIntentBits.Guilds],
});

// Handle ready event
client.once(Events.ClientReady, (readyClient) => {
  console.log(`✅ Logged in as ${readyClient.user.tag}`);
  console.log(`📊 Serving ${readyClient.guilds.cache.size} guilds`);

  // Start price alerts if configured
  if (PRICE_ALERT_CHANNEL_ID) {
    startPriceAlerts(client, {
      channelId: PRICE_ALERT_CHANNEL_ID,
      intervalMs: PRICE_ALERT_INTERVAL,
      thresholdPercent: PRICE_ALERT_THRESHOLD,
    });
  }
});

// Handle slash command interactions
client.on(Events.InteractionCreate, async (interaction) => {
  if (!interaction.isChatInputCommand()) return;

  const command = commands.get(interaction.commandName);

  if (!command) {
    console.warn(`Unknown command: ${interaction.commandName}`);
    return;
  }

  try {
    await command.execute(interaction);
  } catch (error) {
    console.error(`Error executing ${interaction.commandName}:`, error);
    
    const errorMessage = '❌ There was an error executing this command.';
    
    if (interaction.replied || interaction.deferred) {
      await interaction.followUp({ content: errorMessage, ephemeral: true });
    } else {
      await interaction.reply({ content: errorMessage, ephemeral: true });
    }
  }
});

// Handle errors
client.on(Events.Error, (error) => {
  console.error('Discord client error:', error);
});

// Login to Discord
client.login(DISCORD_TOKEN);

// Graceful shutdown
process.on('SIGINT', () => {
  console.log('Shutting down...');
  client.destroy();
  process.exit(0);
});

process.on('SIGTERM', () => {
  console.log('Shutting down...');
  client.destroy();
  process.exit(0);
});
