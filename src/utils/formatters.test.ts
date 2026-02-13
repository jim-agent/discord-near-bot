import { formatNumber, formatPercent, truncateMiddle, relativeTime } from './formatters';

describe('formatNumber', () => {
  it('should format numbers in trillions', () => {
    expect(formatNumber(1.5e12)).toBe('1.50T');
    expect(formatNumber(2.75e12)).toBe('2.75T');
  });

  it('should format numbers in billions', () => {
    expect(formatNumber(1.5e9)).toBe('1.50B');
    expect(formatNumber(750e6)).toBe('750.00M');
  });

  it('should format numbers in millions', () => {
    expect(formatNumber(1.5e6)).toBe('1.50M');
    expect(formatNumber(25e6)).toBe('25.00M');
  });

  it('should format numbers in thousands', () => {
    expect(formatNumber(1500)).toBe('1.50K');
    expect(formatNumber(50000)).toBe('50.00K');
  });

  it('should format small numbers without suffix', () => {
    expect(formatNumber(999)).toBe('999.00');
    expect(formatNumber(0.5)).toBe('0.50');
  });
});

describe('formatPercent', () => {
  it('should add + sign for positive values', () => {
    expect(formatPercent(5.5)).toBe('+5.50%');
    expect(formatPercent(0)).toBe('+0.00%');
  });

  it('should not add + sign for negative values', () => {
    expect(formatPercent(-3.25)).toBe('-3.25%');
    expect(formatPercent(-0.01)).toBe('-0.01%');
  });
});

describe('truncateMiddle', () => {
  it('should truncate long strings in the middle', () => {
    const hash = '5abc123def456ghi789jkl012mno345pqr678stu9';
    const truncated = truncateMiddle(hash, 20);
    expect(truncated.length).toBeLessThanOrEqual(20);
    expect(truncated).toContain('...');
  });

  it('should not truncate short strings', () => {
    const short = 'hello';
    expect(truncateMiddle(short, 10)).toBe('hello');
  });
});

describe('relativeTime', () => {
  it('should return "just now" for recent timestamps', () => {
    const now = Date.now() / 1000 - 30;
    expect(relativeTime(now)).toBe('just now');
  });

  it('should return minutes for timestamps within an hour', () => {
    const fiveMinutesAgo = Date.now() / 1000 - 300;
    expect(relativeTime(fiveMinutesAgo)).toBe('5m ago');
  });

  it('should return hours for timestamps within a day', () => {
    const twoHoursAgo = Date.now() / 1000 - 7200;
    expect(relativeTime(twoHoursAgo)).toBe('2h ago');
  });

  it('should return days for older timestamps', () => {
    const threeDaysAgo = Date.now() / 1000 - 259200;
    expect(relativeTime(threeDaysAgo)).toBe('3d ago');
  });
});
