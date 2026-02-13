import axios from 'axios';
import { getNearPrice, getNearMarketData } from './coingecko';

jest.mock('axios');
const mockedAxios = axios as jest.Mocked<typeof axios>;

describe('CoinGecko Service', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('getNearPrice', () => {
    it('should fetch and return NEAR price data', async () => {
      const mockResponse = {
        data: {
          near: {
            usd: 5.25,
            usd_24h_change: 2.5,
            usd_24h_vol: 150000000,
            usd_market_cap: 5000000000,
            btc: 0.00012,
            eth: 0.0025,
            last_updated_at: 1704067200,
          },
        },
      };

      mockedAxios.get.mockResolvedValueOnce(mockResponse);

      const result = await getNearPrice();

      expect(mockedAxios.get).toHaveBeenCalledTimes(1);
      expect(result.usd).toBe(5.25);
      expect(result.usd_24h_change).toBe(2.5);
      expect(result.btc).toBe(0.00012);
    });

    it('should throw error on API failure', async () => {
      const networkError = new Error('Network error');
      mockedAxios.get.mockRejectedValueOnce(networkError);
      (mockedAxios.isAxiosError as unknown as jest.Mock) = jest.fn().mockReturnValue(true);

      await expect(getNearPrice()).rejects.toThrow('CoinGecko API error');
    });
  });

  describe('getNearMarketData', () => {
    it('should fetch and return NEAR market data', async () => {
      const mockResponse = {
        data: {
          market_cap_rank: 35,
          market_data: {
            price_change_percentage_24h: 2.5,
            price_change_percentage_7d: -1.2,
            price_change_percentage_30d: 15.8,
            circulating_supply: 1000000000,
            total_supply: 1200000000,
            max_supply: null,
            ath: { usd: 20.42 },
            ath_date: { usd: '2022-01-16T00:00:00.000Z' },
            atl: { usd: 0.526 },
            atl_date: { usd: '2020-11-04T00:00:00.000Z' },
          },
        },
      };

      mockedAxios.get.mockResolvedValueOnce(mockResponse);

      const result = await getNearMarketData();

      expect(result.market_cap_rank).toBe(35);
      expect(result.price_change_percentage_24h).toBe(2.5);
      expect(result.ath).toBe(20.42);
      expect(result.max_supply).toBeNull();
    });
  });
});
