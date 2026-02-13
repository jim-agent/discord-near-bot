import { SlashCommandBuilder, ChatInputCommandInteraction, EmbedBuilder } from 'discord.js';
import { getAccountInfo, isValidAccountId, yoctoToNear } from '../services/near-rpc';
import { getNearPrice } from '../services/coingecko';

export const data = new SlashCommandBuilder()
  .setName('near-wallet')
  .setDescription('Get information about a NEAR wallet')
  .addStringOption(option =>
    option
      .setName('address')
      .setDescription('NEAR wallet address (e.g., example.near)')
      .setRequired(true)
  );

export async function execute(interaction: ChatInputCommandInteraction): Promise<void> {
  const address = interaction.options.getString('address', true).toLowerCase();

  if (!isValidAccountId(address)) {
    await interaction.reply({
      content: '❌ Invalid NEAR account ID. Account IDs should be 2-64 characters, lowercase alphanumeric with optional `.`, `-`, `_`.',
      ephemeral: true,
    });
    return;
  }

  await interaction.deferReply();

  try {
    const [accountInfo, priceData] = await Promise.all([
      getAccountInfo(address),
      getNearPrice(),
    ]);

    const balanceNear = yoctoToNear(accountInfo.amount);
    const lockedNear = yoctoToNear(accountInfo.locked);
    const balanceUsd = parseFloat(balanceNear) * priceData.usd;

    const hasContract = accountInfo.code_hash !== '11111111111111111111111111111111';

    const embed = new EmbedBuilder()
      .setTitle(`👛 NEAR Wallet: ${address}`)
      .setColor(0x00d4aa)
      .addFields(
        { 
          name: '💰 Available Balance', 
          value: `**${parseFloat(balanceNear).toFixed(4)} Ⓝ**\n≈ $${balanceUsd.toFixed(2)} USD`, 
          inline: true 
        },
        { 
          name: '🔒 Staked/Locked', 
          value: `${parseFloat(lockedNear).toFixed(4)} Ⓝ`, 
          inline: true 
        },
        { 
          name: '📦 Storage Used', 
          value: `${(accountInfo.storage_usage / 1024).toFixed(2)} KB`, 
          inline: true 
        },
        { 
          name: '📜 Has Contract', 
          value: hasContract ? '✅ Yes' : '❌ No', 
          inline: true 
        },
        { 
          name: '🔢 Block Height', 
          value: accountInfo.block_height.toLocaleString(), 
          inline: true 
        }
      )
      .setFooter({ text: `NEAR price: $${priceData.usd.toFixed(4)}` })
      .setTimestamp();

    // Add explorer link
    embed.setURL(`https://nearblocks.io/address/${address}`);

    await interaction.editReply({ embeds: [embed] });
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : 'Unknown error';
    
    // Check if it's a "does not exist" error
    if (errorMessage.includes('does not exist')) {
      await interaction.editReply({
        content: `❌ Account \`${address}\` does not exist on NEAR mainnet.`,
      });
    } else {
      await interaction.editReply({
        content: `❌ Failed to fetch wallet info: ${errorMessage}`,
      });
    }
  }
}
