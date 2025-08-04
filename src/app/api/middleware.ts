
import { type NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { apiKeyTable } from '@/lib/db/schema';
import { eq } from 'drizzle-orm';

type ApiHandler = (request: NextRequest, ...args: any[]) => Promise<NextResponse> | NextResponse;

export function withApiKey(handler: ApiHandler): ApiHandler {
  return async (request: NextRequest, ...args: any[]) => {
    const apiKey = request.headers.get('X-API-Key');

    if (!apiKey) {
      return new NextResponse(JSON.stringify({ error: 'Unauthorized: API Key is missing' }), {
        status: 401,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    try {
      const keyExists = await db.query.apiKeyTable.findFirst({
        where: eq(apiKeyTable.key, apiKey),
      });

      if (!keyExists) {
        return new NextResponse(JSON.stringify({ error: 'Unauthorized: Invalid API Key' }), {
          status: 401,
          headers: { 'Content-Type': 'application/json' },
        });
      }

      // If the key is valid, proceed to the actual handler
      return handler(request, ...args);
    } catch (error) {
        console.error('[API_KEY_AUTH_ERROR]', error);
        return new NextResponse('Internal Server Error', { status: 500 });
    }
  };
}
