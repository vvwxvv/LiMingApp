import bcrypt from 'bcryptjs';

export const userApiConfig = {
  collectionName: 'users',

  enablePagination: false,
  defaultPageSize: 10000,
  maxPageSize: 10000,

  enableSearch: true,
  enableSorting: true,
  enableSoftDelete: false,
  enableBulkOperations: false,
  enableAutoFillArtist: false,

  defaultSortField: 'createdAt',
  defaultSortOrder: -1,

  requiredFields: ['username', 'email', 'password'],
  uniqueFields: ['username', 'email'],
  searchableFields: ['username', 'email'],
  arrayFields: [],
  validFields: [
    '_id',
    'username',
    'email',
    'password',
    'lastLoginAt',
    'createdAt',
  ],

  // Runs for both create and update, so every rule the owner can break in the
  // form is answered with a 400 from one place (beforeUpdate used to throw a
  // plain Error for a bad email, which surfaced as a 500).
  customValidation: async (data, operation) => {
    if (data.email) {
      const email = String(data.email).trim();
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(email)) {
        return { valid: false, error: 'Invalid email format' };
      }
      if (email.length > 254) {
        return { valid: false, error: 'Email must be 254 characters or fewer' };
      }
    }
    if (data.username) {
      const name = String(data.username).trim();
      if (name.length < 2 || name.length > 60) {
        return { valid: false, error: 'Username must be 2–60 characters long' };
      }
    }
    // bcrypt silently ignores bytes past 72; rejecting is honest.
    if (data.password && (operation === 'create' || data.password.length)) {
      if (data.password.length < 6) {
        return { valid: false, error: 'Password must be at least 6 characters long' };
      }
      if (data.password.length > 72) {
        return { valid: false, error: 'Password must be 72 characters or fewer' };
      }
    }
    return { valid: true };
  },

  beforeCreate: async (data) => {
    if (data.password) {
      data.password = await bcrypt.hash(data.password, 10);
    }
    data.lastLoginAt = null;
    if (data.username) {
      data.username = data.username.trim();
    }
    if (data.email) {
      data.email = data.email.trim().toLowerCase();
    }
    return data;
  },

  beforeUpdate: async (id, data, existing) => {
    if (data.password && data.password !== existing.password) {
      data.password = await bcrypt.hash(data.password, 10);
    }
    if (data.username) {
      data.username = data.username.trim();
    }
    if (data.email) {
      data.email = data.email.trim().toLowerCase();
    }
    return data;
  },

  transformResponse: async (data) => {
    if (Array.isArray(data)) {
      return data.map(item => {
        const { password, ...safeData } = item;
        return safeData;
      });
    }
    const { password, ...safeData } = data;
    return safeData;
  }
};
