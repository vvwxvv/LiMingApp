// app/api/r2/route.ts — list R2 bucket objects (admin-only) for the manager.
import { NextRequest, NextResponse } from 'next/server';
import { S3Client, ListObjectsV2Command } from '@aws-sdk/client-s3';
import { isAuthorizedAdmin } from '@/app/api/_lib/adminAuth';

export async function GET(req: NextRequest) {
  if (!isAuthorizedAdmin(req)) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }

  const required = ['R2_ACCOUNT_ID', 'R2_ACCESS_KEY_ID', 'R2_ACCESS_KEY', 'R2_BUCKET_NAME'];
  const missing = required.filter((k) => !process.env[k]);
  if (missing.length) {
    return NextResponse.json({ error: 'R2 not configured', missing }, { status: 500 });
  }

  const r2Client = new S3Client({
    region: 'auto',
    endpoint: `https://${process.env.R2_ACCOUNT_ID}.r2.cloudflarestorage.com`,
    credentials: {
      accessKeyId: process.env.R2_ACCESS_KEY_ID!,
      secretAccessKey: process.env.R2_ACCESS_KEY!,
    },
    forcePathStyle: false,
  });

  try {
    const sp = req.nextUrl.searchParams;
    const prefix = sp.get('prefix') || '';
    const token = sp.get('token') || undefined;
    const maxKeys = Math.min(Number(sp.get('limit') || 100), 1000);

    const result = await r2Client.send(new ListObjectsV2Command({
      Bucket: process.env.R2_BUCKET_NAME!,
      Prefix: prefix || undefined,
      MaxKeys: maxKeys,
      ContinuationToken: token,
    }));

    return NextResponse.json({
      objects: (result.Contents || []).map((o) => ({
        key: o.Key || '',
        size: o.Size ?? 0,
        lastModified: o.LastModified ? o.LastModified.toISOString() : null,
      })),
      isTruncated: result.IsTruncated ?? false,
      nextToken: result.NextContinuationToken ?? null,
      count: result.KeyCount ?? 0,
      prefix: result.Prefix || '',
    });
  } catch (err) {
    console.error('[r2/list] failed:', err);
    return NextResponse.json({ error: 'Failed to list R2 objects', detail: String(err) }, { status: 500 });
  }
}
