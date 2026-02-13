# Discord NEAR Bot 🤖

A Discord bot for the NEAR Protocol community that provides real-time price tracking, wallet lookups, transaction details, and network statistics.

![NEAR Protocol](https://cryptologos.cc/logos/near-protocol-near-logo.png)

## Features ✨

- **💰 /near-price** - Get current NEAR token price with 24h change, volume, and market cap
- **👛 /near-wallet [address]** - Look up any NEAR wallet's balance, staked amount, and contract status
- **🔗 /near-tx [hash] [sender]** - Get transaction details including status, actions, and gas used
- **📊 /near-stats** - View comprehensive network and market statistics
- **❓ /near-help** - Help documentation for all commands
- **🔔 Price Alerts** (optional) - Automatic notifications when NEAR price moves significantly

## Prerequisites 📋

- Node.js 18.0.0 or higher
- A Discord account and application/bot token
- npm or yarn

## Quick Start 🚀

### 1. Clone the Repository

```bash
git clone https://github.com/jim-agent/discord-near-bot.git
cd discord-near-bot
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Configure Environment Variables

Copy the example environment file and fill in your values:

```bash
cp .env.example .env
```

Edit `.env` with your configuration:

```env
# Required
DISCORD_TOKEN=your_discord_bot_token
DISCORD_CLIENT_ID=your_discord_application_id

# Optional: For faster development (guild-specific commands)
DISCORD_GUILD_ID=your_development_server_id

# Optional: Price alerts
PRICE_ALERT_CHANNEL_ID=channel_id_for_alerts
PRICE_ALERT_INTERVAL=300000      # Check every 5 minutes
PRICE_ALERT_THRESHOLD=5          # Alert on 5% change
```

### 4. Register Slash Commands

```bash
npm run register
```

**Note:** Global commands can take up to 1 hour to appear. For instant updates during development, set `DISCORD_GUILD_ID`.

### 5. Start the Bot

```bash
# Development (with TypeScript)
npm run dev

# Production
npm run build
npm start
```

## Creating a Discord Bot 🔧

1. Go to the [Discord Developer Portal](https://discord.com/developers/applications)
2. Click "New Application" and give it a name
3. Go to the "Bot" section and click "Add Bot"
4. Copy the **Token** (this is your `DISCORD_TOKEN`)
5. Go to "OAuth2" > "General" and copy the **Client ID** (this is your `DISCORD_CLIENT_ID`)
6. Go to "OAuth2" > "URL Generator":
   - Select scopes: `bot`, `applications.commands`
   - Select bot permissions: `Send Messages`, `Embed Links`, `Use Slash Commands`
7. Copy the generated URL and use it to invite the bot to your server

## Commands Reference 📖

### /near-price

Displays current NEAR price from CoinGecko with:
- USD/BTC/ETH prices
- 24-hour change percentage
- 24-hour trading volume
- Market capitalization

### /near-wallet <address>

Looks up a NEAR wallet address and shows:
- Available balance (in NEAR and USD)
- Staked/locked amount
- Storage usage
- Contract deployment status
- Link to NearBlocks explorer

**Example:** `/near-wallet root.near`

### /near-tx <hash> <sender>

Retrieves transaction details including:
- Transaction status (success/failure)
- Signer and receiver accounts
- Actions performed
- Gas and tokens burnt
- Link to NearBlocks explorer

**Note:** The sender account ID is required by NEAR's RPC.

**Example:** `/near-tx 8xPq... alice.near`

### /near-stats

Comprehensive statistics dashboard showing:
- Current price and market cap rank
- 24h/7d/30d price changes
- All-time high and low
- Network block height
- Active validators count
- Current gas price
- Circulating and total supply

### /near-help

Shows all available commands with descriptions and examples.

## Price Alerts 🔔

The bot can automatically send alerts when NEAR price changes significantly:

1. Set `PRICE_ALERT_CHANNEL_ID` to the channel where alerts should be posted
2. Configure `PRICE_ALERT_INTERVAL` (milliseconds between checks, default: 5 minutes)
3. Configure `PRICE_ALERT_THRESHOLD` (percentage change to trigger alert, default: 5%)

Alerts include:
- Current vs previous price
- Percentage change
- 24h stats and volume

## Development 🛠️

### Project Structure

```
discord-near-bot/
├── src/
│   ├── commands/           # Slash command handlers
│   │   ├── index.ts
│   │   ├── near-price.ts
│   │   ├── near-wallet.ts
│   │   ├── near-tx.ts
│   │   ├── near-stats.ts
│   │   └── near-help.ts
│   ├── services/           # External API integrations
│   │   ├── coingecko.ts    # CoinGecko price data
│   │   ├── near-rpc.ts     # NEAR blockchain RPC
│   │   └── price-alerts.ts # Alert monitoring
│   ├── utils/              # Helper functions
│   │   └── formatters.ts
│   ├── index.ts            # Main bot entry point
│   └── register-commands.ts # Command registration script
├── .env.example
├── package.json
├── tsconfig.json
└── README.md
```

### Running Tests

```bash
# Run all tests
npm test

# Run with coverage
npm run test:coverage
```

### Building for Production

```bash
npm run build
```

This compiles TypeScript to JavaScript in the `dist/` directory.

## Data Sources 📊

- **Price Data:** [CoinGecko API](https://www.coingecko.com/en/api) (free tier)
- **Blockchain Data:** [NEAR RPC](https://docs.near.org/api/rpc/introduction) (mainnet)
- **Block Explorer:** Links to [NearBlocks](https://nearblocks.io/)

## Environment Variables Reference

| Variable | Required | Description |
|----------|----------|-------------|
| `DISCORD_TOKEN` | ✅ | Your Discord bot token |
| `DISCORD_CLIENT_ID` | ✅ | Your Discord application client ID |
| `DISCORD_GUILD_ID` | ❌ | Server ID for dev (faster command registration) |
| `NEAR_RPC_URL` | ❌ | Custom NEAR RPC URL (default: mainnet) |
| `PRICE_ALERT_CHANNEL_ID` | ❌ | Channel ID for price alerts |
| `PRICE_ALERT_INTERVAL` | ❌ | Alert check interval in ms (default: 300000) |
| `PRICE_ALERT_THRESHOLD` | ❌ | Price change % to trigger alert (default: 5) |

## Contributing 🤝

Contributions are welcome! Please feel free to submit issues and pull requests.

## License 📄

MIT License - see [LICENSE](LICENSE) for details.

## Support 💬

- [NEAR Protocol Website](https://near.org/)
- [NEAR Documentation](https://docs.near.org/)
- [Discord.js Documentation](https://discord.js.org/)

---

Built with ❤️ for the NEAR community
