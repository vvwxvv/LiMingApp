// app/api/subscribe/route.js - Subscribe API using the API Shell

import { NextResponse } from 'next/server';
import { createApiHandler } from '@/app/api/_lib/api_shell';
import { isAuthorizedAdmin } from '@/app/api/_lib/adminAuth';
import { rateLimit } from '@/app/api/_lib/rateLimit';
import { subscribeApiConfig } from '@/app/api/_config/subscribe_api_config';

// Use centralized config with additional lifecycle hooks
const subscribeConfig = {
  ...subscribeApiConfig,
  
  // Additional lifecycle hooks
  afterCreate: async (data, result) => {
    console.debug('Subscribe - Created with ID:', result.insertedId);
    // Could trigger notifications, welcome emails, etc.
  },
  
  afterUpdate: async (id, _data, _result) => {
    console.debug('Subscribe - Updated:', id);
  },
  
  beforeDelete: async (id) => {
    console.debug('Subscribe - Before delete:', id);
  },
  
  afterDelete: async (id, _result) => {
    console.debug('Subscribe - Deleted:', id);
  }
};

// Create API handlers
const handlers = createApiHandler(subscribeConfig);

// Export handlers
// Phase 0: subscriber emails are PII. POST stays public (newsletter signup);
// reads require an admin token/JWT until the Phase 2 session guard lands.
export async function GET(request) {
  if (!isAuthorizedAdmin(request)) {
    return NextResponse.json({ message: 'Forbidden' }, { status: 403 });
  }
  return handlers.GET(request);
}
// Newsletter signup: 5 per IP per 10 minutes. A re-subscribe still answers 409
// from the handler, so the cap only stops floods of fresh addresses.
export async function POST(request) {
  const limited = rateLimit(request, { name: "subscribe", limit: 5, windowMs: 10 * 60 * 1000 });
  if (limited) return limited;
  return handlers.POST(request);
}
export const PUT = handlers.PUT;
export const DELETE = handlers.DELETE;
