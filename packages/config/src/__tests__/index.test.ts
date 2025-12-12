import { describe, expect, it } from 'vitest';

import { getEnv } from '../index';

describe('config', () => {
  it('should get environment variable', () => {
    process.env.TEST_VAR = 'test';
    expect(getEnv('TEST_VAR')).toBe('test');
  });

  it('should return default value when env var is not set', () => {
    expect(getEnv('NON_EXISTENT_VAR', 'default')).toBe('default');
  });
});
