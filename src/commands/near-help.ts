import { SlashCommandBuilder, ChatInputCommandInteraction, EmbedBuilder } from 'discord.js';

export const data = new SlashCommandBuilder()
  .setName('near-help')
  .setDescription('Get help with NEAR bot commands');

export async function execute(interaction: ChatInputCommandInteraction): Promise<void> {
  const embed = new EmbedBuilder()
    .setTitle('📚 NEAR Bot Commands')
    .setColor(0x00d4aa)
    .setDescription('Your gateway to NEAR Protocol data right in Discord!')
    .addFields(
      {
        name: '💰 /near-price',
        value: 'Get the current NEAR token price with 24h change, volume, and market cap.',
        inline: false,
      },
      {
        name: '👛 /near-wallet <address>',
        value: 'Look up any NEAR wallet. See balance, staked amount, storage usage, and contract status.\n**Example:** `/near-wallet root.near`',
        inline: false,
      },
      {
        name: '🔗 /near-tx <hash> <sender>',
        value: 'Get transaction details including status, actions, and gas used.\n**Example:** `/near-tx 5abc... sender.near`',
        inline: false,
      },
      {
        name: '📊 /near-stats',
        value: 'View comprehensive NEAR network and market statistics including price trends, supply data, and validator count.',
        inline: false,
      },
      {
        name: '❓ /near-help',
        value: 'Shows this help message.',
        inline: false,
      }
    )
    .addFields(
      {
        name: '🔔 Price Alerts',
        value: 'Server admins can enable automatic price alerts in a channel. The bot will notify when NEAR price moves significantly.',
        inline: false,
      },
      {
        name: '🔗 Useful Links',
        value: [
          '• [NEAR Protocol](https://near.org/)',
          '• [NearBlocks Explorer](https://nearblocks.io/)',
          '• [NEAR Wallet](https://wallet.near.org/)',
          '• [NEAR Documentation](https://docs.near.org/)',
        ].join('\n'),
        inline: false,
      }
    )
    .setFooter({ text: 'Built with ❤️ for the NEAR community' })
    .setTimestamp();

  await interaction.reply({ embeds: [embed] });
}
