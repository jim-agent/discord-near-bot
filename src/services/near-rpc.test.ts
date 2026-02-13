import { isValidAccountId, isValidTxHash, yoctoToNear } from './near-rpc';

describe('isValidAccountId', () => {
  it('should accept valid account IDs', () => {
    expect(isValidAccountId('alice.near')).toBe(true);
    expect(isValidAccountId('bob')).toBe(true);
    expect(isValidAccountId('app.nearcrowd.near')).toBe(true);
    expect(isValidAccountId('a-b_c.near')).toBe(true);
    expect(isValidAccountId('user123')).toBe(true);
  });

  it('should reject invalid account IDs', () => {
    expect(isValidAccountId('')).toBe(false);
    expect(isValidAccountId('a')).toBe(false); // too short
    expect(isValidAccountId('A')).toBe(false); // uppercase not allowed
    expect(isValidAccountId('user@near')).toBe(false);
    expect(isValidAccountId('user near')).toBe(false);
    expect(isValidAccountId('.near')).toBe(false);
    expect(isValidAccountId('a'.repeat(65))).toBe(false); // too long
  });
});

describe('isValidTxHash', () => {
  it('should accept valid transaction hashes', () => {
    // Valid base58 hashes (43-44 chars, no 0, O, I, l)
    expect(isValidTxHash('5Z2SFRYhpQn3TYjP9VC6T8KJ4VUvFYnvjVq1NLkE1234')).toBe(true);
    expect(isValidTxHash('AbC123XyZ789QwErTyUApAsDfGhJkLzXcVbNmQw1234')).toBe(true);
  });

  it('should reject invalid transaction hashes', () => {
    expect(isValidTxHash('')).toBe(false);
    expect(isValidTxHash('too-short')).toBe(false);
    expect(isValidTxHash('0123456789')).toBe(false); // contains 0
    expect(isValidTxHash('contains spaces here123456789012345678901234')).toBe(false);
  });
});

describe('yoctoToNear', () => {
  it('should convert yoctoNEAR to NEAR correctly', () => {
    // 1 NEAR = 10^24 yoctoNEAR
    expect(yoctoToNear('1000000000000000000000000')).toBe('1.000000');
    expect(yoctoToNear('0')).toBe('0.000000');
    expect(yoctoToNear('500000000000000000000000')).toBe('0.500000');
  });

  it('should handle large amounts', () => {
    // 1000 NEAR
    expect(yoctoToNear('1000000000000000000000000000')).toBe('1000.000000');
  });

  it('should handle fractional amounts', () => {
    // 0.123456 NEAR
    expect(yoctoToNear('123456000000000000000000')).toBe('0.123456');
  });
});
