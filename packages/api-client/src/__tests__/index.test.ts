import { describe, expect, it } from 'vitest';

import { ApiClient } from '../index';

describe('ApiClient', () => {
  it('should create an instance', () => {
    const client = new ApiClient({ baseURL: 'http://localhost:3000' });
    expect(client).toBeDefined();
  });
});
