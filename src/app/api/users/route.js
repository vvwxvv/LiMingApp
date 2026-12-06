// app/api/users/route.js - User API using the API Shell with bcrypt functionality

import { NextResponse } from 'next/server';
import { createApiHandler } from '@/app/api/_lib/api_shell';
import { isAuthorizedAdmin } from '@/app/api/_lib/adminAuth';
import { userApiConfig } from '@/app/api/_config/user_api_config';

// Use centralized config with additional lifecycle hooks
const userConfig = {
  ...userApiConfig,
  
  // Additional lifecycle hooks
  afterCreate: async (data, result) => {
    console.debug('User - Created with ID:', result.insertedId);
    // Could trigger notifications, webhooks, etc.
  },
  
  afterUpdate: async (id, _data, _result) => {
    console.debug('User - Updated:', id);
  },
  
  beforeDelete: async (id) => {
    console.debug('User - Before delete:', id);
  },
  
  afterDelete: async (id, _result) => {
    console.debug('User - Deleted:', id);
  }
};

// Create API handlers
const handlers = createApiHandler(userConfig);

// Export handlers
// Phase 0: the account list is not public. Reads require an admin token/JWT
// (no manager page consumes this endpoint).
export async function GET(request) {
  if (!isAuthorizedAdmin(request)) {
    return NextResponse.json({ message: 'Forbidden' }, { status: 403 });
  }
  return handlers.GET(request);
}
export const POST = handlers.POST;
export const PUT = handlers.PUT;
export const DELETE = handlers.DELETE;