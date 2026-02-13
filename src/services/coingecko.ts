import axios from 'axios';

const COINGECKO_API = 'https://api.coingecko.com/api/v3';

export interface NearPriceData {
  usd: number;
  usd_24h_change: number;
  usd_24h_vol: number;
  usd_market_cap: number;
  btc: number;
  eth: number;
  last_updated_at: number;
}

export interface NearMarketData {
  market_cap_rank: number;
  price_change_percentage_24h: number;
  price_change_percentage_7d: number;
  price_change_percentage_30d: number;
  circulating_supply: number;
  total_supply: number;
  max_supply: number | null;
  ath: number;
  ath_date: string;
  atl: number;
  atl_date: string;
}

/**
 * Fetches current NEAR price and basic market data from CoinGecko
 */
export async function getNearPrice(): Promise<NearPriceData> {
  try {
    const response = await axios.get(`${COINGECKO_API}/simple/price`, {
      params: {
        ids: 'near',
        vs_currencies: 'usd,btc,eth',
        include_24hr_vol: true,
        include_24hr_change: true,
        include_market_cap: true,
        include_last_updated_at: true,
      },
      timeout: 10000,
    });

    const data = response.data.near;
    return {
      usd: data.usd,
      usd_24h_change: data.usd_24h_change,
      usd_24h_vol: data.usd_24h_vol,
      usd_market_cap: data.usd_market_cap,
      btc: data.btc,
      eth: data.eth,
      last_updated_at: data.last_updated_at,
    };
  } catch (error) {
    if (axios.isAxiosError(error)) {
      throw new Error(`CoinGecko API error: ${error.message}`);
    }
    throw error;
  }
}

/**
 * Fetches detailed NEAR market data from CoinGecko
 */
export async function getNearMarketData(): Promise<NearMarketData> {
  try {
    const response = await axios.get(`${COINGECKO_API}/coins/near`, {
      params: {
        localization: false,
        tickers: false,
        community_data: false,
        developer_data: false,
        sparkline: false,
      },
      timeout: 10000,
    });

    const data = response.data.market_data;
    return {
      market_cap_rank: response.data.market_cap_rank,
      price_change_percentage_24h: data.price_change_percentage_24h,
      price_change_percentage_7d: data.price_change_percentage_7d,
      price_change_percentage_30d: data.price_change_percentage_30d,
      circulating_supply: data.circulating_supply,
      total_supply: data.total_supply,
      max_supply: data.max_supply,
      ath: data.ath.usd,
      ath_date: data.ath_date.usd,
      atl: data.atl.usd,
      atl_date: data.atl_date.usd,
    };
  } catch (error) {
    if (axios.isAxiosError(error)) {
      throw new Error(`CoinGecko API error: ${error.message}`);
    }
    throw error;
  }
}
