import { SlashCommandBuilder, ChatInputCommandInteraction, EmbedBuilder } from 'discord.js';
import { getNearPrice } from '../services/coingecko';
import { formatNumber, formatPercent } from '../utils/formatters';

export const data = new SlashCommandBuilder()
  .setName('near-price')
  .setDescription('Get the current NEAR token price');

export async function execute(interaction: ChatInputCommandInteraction): Promise<void> {
  await interaction.deferReply();

  try {
    const priceData = await getNearPrice();
    
    const changeEmoji = priceData.usd_24h_change >= 0 ? '📈' : '📉';
    const changeColor = priceData.usd_24h_change >= 0 ? 0x00ff00 : 0xff0000;

    const embed = new EmbedBuilder()
      .setTitle('💎 NEAR Protocol Price')
      .setColor(changeColor)
      .setThumbnail('https://cryptologos.cc/logos/near-protocol-near-logo.png')
      .addFields(
        { name: '💵 USD Price', value: `$${priceData.usd.toFixed(4)}`, inline: true },
        { name: '₿ BTC Price', value: `${priceData.btc.toFixed(8)} BTC`, inline: true },
        { name: 'Ξ ETH Price', value: `${priceData.eth.toFixed(6)} ETH`, inline: true },
        { 
          name: `${changeEmoji} 24h Change`, 
          value: formatPercent(priceData.usd_24h_change), 
          inline: true 
        },
        { 
          name: '📊 24h Volume', 
          value: `$${formatNumber(priceData.usd_24h_vol)}`, 
          inline: true 
        },
        { 
          name: '🏦 Market Cap', 
          value: `$${formatNumber(priceData.usd_market_cap)}`, 
          inline: true 
        }
      )
      .setFooter({ text: 'Data from CoinGecko • Prices update in real-time' })
      .setTimestamp(new Date(priceData.last_updated_at * 1000));

    await interaction.editReply({ embeds: [embed] });
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : 'Unknown error';
    await interaction.editReply({
      content: `❌ Failed to fetch NEAR price: ${errorMessage}`,
    });
  }
}
