import { Client, TextChannel, EmbedBuilder } from 'discord.js';
import { getNearPrice, NearPriceData } from './coingecko';

interface PriceAlertConfig {
  channelId: string;
  intervalMs: number;
  thresholdPercent: number;
}

let lastPrice: number | null = null;
let alertInterval: NodeJS.Timeout | null = null;

/**
 * Starts the price alert monitoring service
 */
export function startPriceAlerts(client: Client, config: PriceAlertConfig): void {
  if (alertInterval) {
    clearInterval(alertInterval);
  }

  console.log(`Starting price alerts for channel ${config.channelId}`);
  console.log(`Checking every ${config.intervalMs / 1000}s, threshold: ${config.thresholdPercent}%`);

  alertInterval = setInterval(async () => {
    try {
      const priceData = await getNearPrice();
      await checkAndAlert(client, config, priceData);
    } catch (error) {
      console.error('Price alert check failed:', error);
    }
  }, config.intervalMs);

  // Initial check
  getNearPrice()
    .then(priceData => checkAndAlert(client, config, priceData))
    .catch(console.error);
}

/**
 * Stops the price alert monitoring service
 */
export function stopPriceAlerts(): void {
  if (alertInterval) {
    clearInterval(alertInterval);
    alertInterval = null;
    lastPrice = null;
    console.log('Price alerts stopped');
  }
}

/**
 * Checks price change and sends alert if threshold exceeded
 */
async function checkAndAlert(
  client: Client,
  config: PriceAlertConfig,
  priceData: NearPriceData
): Promise<void> {
  const currentPrice = priceData.usd;

  if (lastPrice === null) {
    lastPrice = currentPrice;
    console.log(`Initial NEAR price: $${currentPrice.toFixed(4)}`);
    return;
  }

  const changePercent = ((currentPrice - lastPrice) / lastPrice) * 100;
  const absChange = Math.abs(changePercent);

  if (absChange >= config.thresholdPercent) {
    const channel = await client.channels.fetch(config.channelId);
    
    if (channel && channel instanceof TextChannel) {
      const embed = createPriceAlertEmbed(currentPrice, lastPrice, changePercent, priceData);
      await channel.send({ embeds: [embed] });
      console.log(`Price alert sent: ${changePercent.toFixed(2)}% change`);
    }

    lastPrice = currentPrice;
  }
}

/**
 * Creates an embed for price alert notification
 */
function createPriceAlertEmbed(
  currentPrice: number,
  previousPrice: number,
  changePercent: number,
  priceData: NearPriceData
): EmbedBuilder {
  const isUp = changePercent > 0;
  const emoji = isUp ? '🚀' : '📉';
  const color = isUp ? 0x00ff00 : 0xff0000;
  const direction = isUp ? 'UP' : 'DOWN';

  return new EmbedBuilder()
    .setTitle(`${emoji} NEAR Price Alert - ${direction} ${Math.abs(changePercent).toFixed(2)}%`)
    .setColor(color)
    .addFields(
      { name: 'Current Price', value: `$${currentPrice.toFixed(4)}`, inline: true },
      { name: 'Previous Price', value: `$${previousPrice.toFixed(4)}`, inline: true },
      { name: 'Change', value: `${changePercent > 0 ? '+' : ''}${changePercent.toFixed(2)}%`, inline: true },
      { name: '24h Change', value: `${priceData.usd_24h_change.toFixed(2)}%`, inline: true },
      { name: '24h Volume', value: `$${formatNumber(priceData.usd_24h_vol)}`, inline: true },
      { name: 'Market Cap', value: `$${formatNumber(priceData.usd_market_cap)}`, inline: true }
    )
    .setFooter({ text: 'Data from CoinGecko' })
    .setTimestamp();
}

/**
 * Formats large numbers with K, M, B suffixes
 */
function formatNumber(num: number): string {
  if (num >= 1e9) return `${(num / 1e9).toFixed(2)}B`;
  if (num >= 1e6) return `${(num / 1e6).toFixed(2)}M`;
  if (num >= 1e3) return `${(num / 1e3).toFixed(2)}K`;
  return num.toFixed(2);
}
