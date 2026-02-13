import { Collection, SlashCommandBuilder, ChatInputCommandInteraction, SlashCommandOptionsOnlyBuilder } from 'discord.js';
import * as nearPrice from './near-price';
import * as nearWallet from './near-wallet';
import * as nearTx from './near-tx';
import * as nearStats from './near-stats';
import * as nearHelp from './near-help';

export interface Command {
  data: SlashCommandBuilder | SlashCommandOptionsOnlyBuilder;
  execute: (interaction: ChatInputCommandInteraction) => Promise<void>;
}

export const commands = new Collection<string, Command>();

// Register all commands
const commandModules: Command[] = [
  nearPrice,
  nearWallet,
  nearTx,
  nearStats,
  nearHelp,
];

for (const command of commandModules) {
  commands.set(command.data.name, command);
}

export function getCommandsData(): ReturnType<SlashCommandBuilder['toJSON']>[] {
  return commandModules.map(cmd => cmd.data.toJSON());
}
