import { SlashCommandBuilder, ChatInputCommandInteraction, EmbedBuilder } from 'discord.js';
import { getNetworkStats, yoctoToNear } from '../services/near-rpc';
import { getNearPrice, getNearMarketData } from '../services/coingecko';
import { formatNumber, formatPercent } from '../utils/formatters';

export const data = new SlashCommandBuilder()
  .setName('near-stats')
  .setDescription('Get NEAR network and market statistics');

export async function execute(interaction: ChatInputCommandInteraction): Promise<void> {
  await interaction.deferReply();

  try {
    const [networkStats, priceData, marketData] = await Promise.all([
      getNetworkStats(),
      getNearPrice(),
      getNearMarketData(),
    ]);

    const totalSupplyNear = yoctoToNear(networkStats.total_supply);
    const gasPriceNear = parseFloat(yoctoToNear(networkStats.gas_price));

    const embed = new EmbedBuilder()
      .setTitle('📊 NEAR Protocol Statistics')
      .setColor(0x00d4aa)
      .setThumbnail('https://cryptologos.cc/logos/near-protocol-near-logo.png')
      .addFields(
        // Price section
        { name: '━━━ 💰 MARKET DATA ━━━', value: '\u200B', inline: false },
        { 
          name: '💵 Current Price', 
          value: `$${priceData.usd.toFixed(4)}`, 
          inline: true 
        },
        { 
          name: '🏆 Market Cap Rank', 
          value: `#${marketData.market_cap_rank}`, 
          inline: true 
        },
        { 
          name: '🏦 Market Cap', 
          value: `$${formatNumber(priceData.usd_market_cap)}`, 
          inline: true 
        },
        { 
          name: '📈 24h Change', 
          value: formatPercent(marketData.price_change_percentage_24h), 
          inline: true 
        },
        { 
          name: '📊 7d Change', 
          value: formatPercent(marketData.price_change_percentage_7d), 
          inline: true 
        },
        { 
          name: '📉 30d Change', 
          value: formatPercent(marketData.price_change_percentage_30d), 
          inline: true 
        },
        { 
          name: '🚀 All-Time High', 
          value: `$${marketData.ath.toFixed(2)}\n${new Date(marketData.ath_date).toLocaleDateString()}`, 
          inline: true 
        },
        { 
          name: '📉 All-Time Low', 
          value: `$${marketData.atl.toFixed(4)}\n${new Date(marketData.atl_date).toLocaleDateString()}`, 
          inline: true 
        },
        { 
          name: '📦 24h Volume', 
          value: `$${formatNumber(priceData.usd_24h_vol)}`, 
          inline: true 
        },
        // Network section
        { name: '━━━ 🌐 NETWORK DATA ━━━', value: '\u200B', inline: false },
        { 
          name: '🔢 Block Height', 
          value: networkStats.block_height.toLocaleString(), 
          inline: true 
        },
        { 
          name: '👥 Active Validators', 
          value: networkStats.num_validators.toString(), 
          inline: true 
        },
        { 
          name: '⛽ Gas Price', 
          value: `${(gasPriceNear * 1e9).toFixed(4)} nNEAR`, 
          inline: true 
        },
        // Supply section
        { name: '━━━ 💎 SUPPLY DATA ━━━', value: '\u200B', inline: false },
        { 
          name: '🔄 Circulating Supply', 
          value: `${formatNumber(marketData.circulating_supply)} Ⓝ`, 
          inline: true 
        },
        { 
          name: '📊 Total Supply', 
          value: `${formatNumber(marketData.total_supply)} Ⓝ`, 
          inline: true 
        },
        { 
          name: '🔒 Max Supply', 
          value: marketData.max_supply ? formatNumber(marketData.max_supply) + ' Ⓝ' : '♾️ None', 
          inline: true 
        }
      )
      .setFooter({ text: 'Data from CoinGecko + NEAR RPC' })
      .setTimestamp();

    await interaction.editReply({ embeds: [embed] });
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : 'Unknown error';
    await interaction.editReply({
      content: `❌ Failed to fetch NEAR statistics: ${errorMessage}`,
    });
  }
}
