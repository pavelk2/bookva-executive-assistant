const userService = require('../src/services/userService');

// Mock Supabase
jest.mock('../src/config/database', () => ({
  supabase: {
    from: jest.fn(() => ({
      select: jest.fn(() => ({
        eq: jest.fn(() => ({
          single: jest.fn(() => ({
            data: null,
            error: { code: 'PGRST116' }
          }))
        }))
      })),
      insert: jest.fn(() => ({
        select: jest.fn(() => ({
          single: jest.fn(() => ({
            data: {
              id: 'test-uuid',
              telegram_id: 123456789,
              username: 'test_user',
              first_name: 'Test',
              last_name: 'User',
              chronotype: 'neutral',
              adhd: false,
              ocd: false,
              focus_duration: 25
            },
            error: null
          }))
        }))
      })),
      update: jest.fn(() => ({
        eq: jest.fn(() => ({
          select: jest.fn(() => ({
            single: jest.fn(() => ({
              data: {
                id: 'test-uuid',
                telegram_id: 123456789,
                chronotype: 'morning',
                adhd: true,
                focus_duration: 30
              },
              error: null
            }))
          }))
        }))
      }))
    }))
  }
}));

describe('UserService', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('getOrCreateUser', () => {
    it('should create a new user when user does not exist', async () => {
      const userData = {
        username: 'test_user',
        first_name: 'Test',
        last_name: 'User'
      };

      const result = await userService.getOrCreateUser(123456789, userData);

      expect(result).toBeDefined();
      expect(result.telegram_id).toBe(123456789);
      expect(result.username).toBe('test_user');
    });
  });

  describe('updatePersonality', () => {
    it('should update user personality settings', async () => {
      const personalityData = {
        chronotype: 'morning',
        adhd: true,
        focus_duration: 30
      };

      const result = await userService.updatePersonality(123456789, personalityData);

      expect(result).toBeDefined();
      expect(result.chronotype).toBe('morning');
      expect(result.adhd).toBe(true);
      expect(result.focus_duration).toBe(30);
    });
  });

  describe('getUserByTelegramId', () => {
    it('should return null when user not found', async () => {
      const result = await userService.getUserByTelegramId(999999999);

      expect(result).toBeNull();
    });
  });
}); 