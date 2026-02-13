import { SlashCommandBuilder, ChatInputCommandInteraction, EmbedBuilder } from 'discord.js';
import { getTransaction, isValidTxHash, yoctoToNear } from '../services/near-rpc';

export const data = new SlashCommandBuilder()
  .setName('near-tx')
  .setDescription('Get information about a NEAR transaction')
  .addStringOption(option =>
    option
      .setName('hash')
      .setDescription('Transaction hash')
      .setRequired(true)
  )
  .addStringOption(option =>
    option
      .setName('sender')
      .setDescription('Sender account ID (required by NEAR RPC)')
      .setRequired(true)
  );

export async function execute(interaction: ChatInputCommandInteraction): Promise<void> {
  const hash = interaction.options.getString('hash', true);
  const sender = interaction.options.getString('sender', true).toLowerCase();

  if (!isValidTxHash(hash)) {
    await interaction.reply({
      content: '❌ Invalid transaction hash. NEAR transaction hashes are 43-44 character base58 strings.',
      ephemeral: true,
    });
    return;
  }

  await interaction.deferReply();

  try {
    const txInfo = await getTransaction(hash, sender);

    const statusEmoji = {
      success: '✅',
      failure: '❌',
      unknown: '❓',
    }[txInfo.status];

    const statusColor = {
      success: 0x00ff00,
      failure: 0xff0000,
      unknown: 0xffff00,
    }[txInfo.status];

    const gasBurntNear = yoctoToNear(txInfo.gas_burnt);
    const tokensBurntNear = yoctoToNear(txInfo.tokens_burnt);

    const embed = new EmbedBuilder()
      .setTitle(`🔗 Transaction Details`)
      .setColor(statusColor)
      .setDescription(`\`${hash.slice(0, 20)}...${hash.slice(-8)}\``)
      .addFields(
        { 
          name: `${statusEmoji} Status`, 
          value: txInfo.status.toUpperCase(), 
          inline: true 
        },
        { 
          name: '👤 Signer', 
          value: `\`${txInfo.signer_id}\``, 
          inline: true 
        },
        { 
          name: '📥 Receiver', 
          value: `\`${txInfo.receiver_id}\``, 
          inline: true 
        },
        { 
          name: '⚡ Actions', 
          value: txInfo.actions.join(', ') || 'None', 
          inline: true 
        },
        { 
          name: '🔥 Gas Burnt', 
          value: `${parseFloat(gasBurntNear).toFixed(6)} Ⓝ`, 
          inline: true 
        },
        { 
          name: '💸 Tokens Burnt', 
          value: `${parseFloat(tokensBurntNear).toFixed(6)} Ⓝ`, 
          inline: true 
        },
        { 
          name: '📄 Receipts', 
          value: txInfo.receipts_outcome.toString(), 
          inline: true 
        }
      )
      .setURL(`https://nearblocks.io/txns/${hash}`)
      .setFooter({ text: 'View full details on NearBlocks' })
      .setTimestamp();

    await interaction.editReply({ embeds: [embed] });
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : 'Unknown error';
    await interaction.editReply({
      content: `❌ Failed to fetch transaction: ${errorMessage}\n\n💡 **Tip:** Make sure you provide the correct sender account ID.`,
    });
  }
}
