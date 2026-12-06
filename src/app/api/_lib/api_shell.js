// apiShell.js - Reusable API factory for MongoDB CRUD operations

import { NextResponse } from 'next/server';
import { ObjectId } from 'mongodb';
import { autoFillArtist } from '@/utils/artistFill.server';
import { getCurrentFormattedDate } from '@/utils/dateFormatter';
import { sortArchive } from '@/utils/archiveSort';
import { getDb as getSharedDb } from '@/app/api/_lib/mongo';
import { cacheKeyFor, invalidateListCache, readListCache, writeListCache } from '@/app/api/_lib/list_cache';
import { guardRead, writeGuard } from '@/app/api/_lib/requestGuard';
import { validatePublicFields } from '@/utils/publicWrite';
import { escapeRegex, publicDraftFilter, sanitizeData, validateRequiredFields } from '@/app/api/_lib/dataSanitize';
import { normalizeMarkField } from '@/app/api/_lib/markField';
import { isSessionValid } from '@/lib/patternSession';
import { publicCreateResponse } from '@/app/api/_lib/publicCreateResponse';

// MongoDB connection: ONE shared client for the whole server (see _lib/mongo.js).
// It used to be a per-module client that every process re-created — and the
// TLS handshake alone costs ~1.4 s against this cluster, so the shared client
// is the difference between "slow page" and "instant page".
async function getDb() {
  return getSharedDb();
}

/**
 * Creates a complete API handler with GET, POST, PUT, DELETE methods
 * @param {Object} config - Configuration object for the API
 * @returns {Object} Object containing GET, POST, PUT, DELETE handler functions
 */
export function createApiHandler(config) {
  const CONFIG = {
    enablePagination: false,
    defaultPageSize: 10000,
    maxPageSize: 10000,
    enableSearch: true,
    enableSorting: true,
    enableSoftDelete: false,
    enableBulkOperations: false,
    enableAutoFillArtist: false,
    // Public writes (enquire/subscribe) bypass the session requirement.
    publicWrite: false,
    collectionName: '',
    // List (GET) responses are cached in-process for this long. 0 disables it.
    listCacheMs: 15000,
    requiredFields: [],
    uniqueFields: [],
    searchableFields: [],
    arrayFields: [],
    jsonFields: [],
    objectIdArrayFields: [],
    dateFields: [],
    validFields: [],
    defaultSortField: 'order',
    defaultSortOrder: 1,
    beforeCreate: null,
    afterCreate: null,
    beforeUpdate: null,
    afterUpdate: null,
    beforeDelete: null,
    afterDelete: null,
    customValidation: null,
    transformResponse: null,
    ...config
  };

  if (!CONFIG.collectionName) {
    throw new Error('collectionName is required in config');
  }

  const getCollection = async () => {
    const db = await getDb();
    return db.collection(CONFIG.collectionName);
  };

  /** Drop this collection's cached list responses (called after every write). */
  const dropListCache = () => invalidateListCache(CONFIG.collectionName);

  // ─── Helper functions ───

  function buildSearchQuery(search) {
    if (!search || !CONFIG.enableSearch || CONFIG.searchableFields.length === 0) {
      return {};
    }
    const searchRegex = { $regex: escapeRegex(search), $options: 'i' };
    return { $or: CONFIG.searchableFields.map(field => ({ [field]: searchRegex })) };
  }

  function buildFilterQuery(filters) {
    const query = {};
    if (CONFIG.enableSoftDelete) {
      query.deletedAt = { $exists: false };
    }
    Object.entries(filters).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== '') {
        query[key] = value;
      }
    });
    return query;
  }

  function mapIdForResponse(doc) {
    if (!doc) return doc;
    const mapped = { ...doc };
    if (mapped._id) {
      mapped.id = mapped._id.toString();
      delete mapped._id;
    }
    return mapped;
  }

  function buildPaginationResponse(data, page, limit, total) {
    const response = { data };
    if (CONFIG.enablePagination) {
      response.pagination = {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
        hasNext: page < Math.ceil(total / limit),
        hasPrev: page > 1
      };
    }
    return response;
  }

  async function applyAutoFillArtist(data) {
    if (!CONFIG.enableAutoFillArtist) return data;
    const dataWithLanguage = { ...data, language: data.language || 'EN' };
    return await autoFillArtist(dataWithLanguage, dataWithLanguage.language);
  }

  // ─── GET ───

  async function GET(request) {
    // Default deny: only collections on the public read list are anonymous.
    const denied = guardRead(request, CONFIG.collectionName);
    if (denied) return denied;
    const signedIn = isSessionValid(request);
    try {
      const collection = await getCollection();
      const { searchParams } = new URL(request.url);

      const search = searchParams.get('search') || '';
      // Query params come from links, bookmarks and bots: clamp them instead of
      // trusting them. `?page=-5&limit=abc` used to fall through to NaN math and
      // return the whole collection; `?limit=99999` bypassed the page size.
      const intParam = (raw, fallback) => {
        const n = Number.parseInt(raw ?? '', 10);
        return Number.isFinite(n) ? n : fallback;
      };
      const page = CONFIG.enablePagination ? Math.max(1, intParam(searchParams.get('page'), 1)) : 1;
      const limit = CONFIG.enablePagination
        ? Math.min(Math.max(1, intParam(searchParams.get('limit'), CONFIG.defaultPageSize)), CONFIG.maxPageSize)
        : CONFIG.maxPageSize;
      const sortField = searchParams.get('sortBy') || CONFIG.defaultSortField;
      const rawSortOrder = intParam(searchParams.get('sortOrder'), Number(CONFIG.defaultSortOrder));
      const sortOrder = rawSortOrder >= 0 ? 1 : -1;
      const fields = searchParams.get('fields')?.split(',') || null;

      const filters = {};
      for (const [key, value] of searchParams.entries()) {
        if (!['search', 'page', 'limit', 'sortBy', 'sortOrder', 'fields'].includes(key)) {
          filters[key] = value;
        }
      }

      const query = {
        ...buildSearchQuery(search),
        ...buildFilterQuery(filters),
        ...publicDraftFilter(CONFIG, signedIn),
      };
      const projection = fields ? fields.reduce((acc, f) => ({ ...acc, [f]: 1 }), {}) : {};
      const sort = CONFIG.enableSorting ? { [sortField]: sortOrder } : {};
      const skip = CONFIG.enablePagination ? (page - 1) * limit : 0;

      // ── Cache ── list responses are re-used for CONFIG.listCacheMs and
      // dropped by every write below, so navigating back to a page (or two
      // pages asking for the same collection) is instant instead of paying
      // another multi-second round trip to the cluster.
      const cacheKey = cacheKeyFor(CONFIG.collectionName, { ...query, view: signedIn ? 'auth' : 'anon' }, projection, sort, skip, limit);
      const cached = readListCache(cacheKey);
      if (cached) {
        return NextResponse.json(cached, {
          status: 200,
          headers: { 'X-List-Cache': 'HIT' },
        });
      }

      const [data, total] = await Promise.all([
        collection.find(query, { projection }).sort(sort).skip(skip).limit(limit).toArray(),
        CONFIG.enablePagination ? collection.countDocuments(query) : collection.estimatedDocumentCount()
      ]);

      let mappedData = data.map(mapIdForResponse);
      // Collections that opt into the shared archive order (artwork/image) sort
      // in JS instead of Mongo's string sort, so "10" lands after "2".
      if (CONFIG.archiveSort && !searchParams.get('sortBy')) {
        // NOTE: this JS sort happens AFTER Mongo's .sort().skip().limit(); it is
        // only correct while limit (default 10000) exceeds the row count. If a
        // collection ever exceeds maxPageSize, switch to an aggregation pipeline.
        if (mappedData.length >= limit) console.warn(`[${CONFIG.collectionName}] archiveSort hit the page limit; cross-page order may be wrong`);
        mappedData = sortArchive(mappedData);
      }
      if (CONFIG.transformResponse) {
        mappedData = await CONFIG.transformResponse(mappedData);
      }

      const body = buildPaginationResponse(mappedData, page, limit, total);
      writeListCache(cacheKey, body, CONFIG.listCacheMs);

      return NextResponse.json(body, {
        status: 200,
        headers: { 'X-List-Cache': 'MISS' },
      });
    } catch (error) {
      console.error(`[${CONFIG.collectionName} GET] Error:`, error.message);
      return NextResponse.json(
        { message: 'Failed to fetch data' },
        { status: 500 }
      );
    }
  }

  // ─── POST ───

  async function POST(request) {
    if (!CONFIG.publicWrite) {
      const denied = writeGuard(request);
      if (denied) return denied;
    }
    try {
      const collection = await getCollection();

      let rawData;
      try {
        rawData = await request.json();
      } catch (parseError) {
        return NextResponse.json(
          { message: 'Invalid JSON in request body', error: parseError.message },
          { status: 400 }
        );
      }

      // Public forms: only their own fields, and only well-formed values.
      // Runs before sanitizeData(), which stringifies objects.
      if (CONFIG.publicWrite) {
        const picked = validatePublicFields(CONFIG, rawData);
        if (picked.error) {
          return NextResponse.json({ message: picked.error }, { status: 400 });
        }
        rawData = picked.data;
      }

      // Validate the RAW body first: hooks hash passwords and lowercase emails,
      // so "password must be 6+ chars" has to see what the client sent.
      if (CONFIG.customValidation) {
        const pre = await CONFIG.customValidation(rawData, 'create');
        if (!pre.valid) {
          return NextResponse.json({ message: pre.error || 'Validation failed' }, { status: 400 });
        }
      }

      // Auto-fill artist
      rawData = await applyAutoFillArtist(rawData);

      // Apply beforeCreate hook
      if (CONFIG.beforeCreate) {
        rawData = await CONFIG.beforeCreate(rawData);
      }

      // `mark` is JSON now — normalise it (scalar string → { value, hide }).
      rawData = normalizeMarkField(CONFIG, rawData, null);

      const sanitized = sanitizeData(CONFIG, rawData);

      // Validate required fields
      const validation = validateRequiredFields(CONFIG, sanitized);
      if (!validation.valid) {
        return NextResponse.json(
          { message: 'Missing required fields', missingFields: validation.missingFields },
          { status: 400 }
        );
      }

      // A create with every field empty is a client bug, not a record: it used
      // to insert a blank row that then showed up as "Untitled" everywhere.
      const hasContent = Object.entries(sanitized).some(
        ([key, value]) =>
          key !== 'updatedAt' &&
          key !== 'createdAt' &&
          (Array.isArray(value) ? value.length > 0 : value !== null && String(value).trim() !== '')
      );
      if (!hasContent) {
        return NextResponse.json(
          { message: 'Nothing to create', error: 'NO_CONTENT' },
          { status: 400 }
        );
      }

      // Custom validation
      if (CONFIG.customValidation) {
        const result = await CONFIG.customValidation(sanitized, 'create');
        if (!result.valid) {
          return NextResponse.json(
            { message: result.error || 'Validation failed' },
            { status: 400 }
          );
        }
      }

      // Check unique fields
      if (CONFIG.uniqueFields.length > 0) {
        const uniqueChecks = CONFIG.uniqueFields
          .filter(field => sanitized[field] !== undefined && sanitized[field] !== null)
          .map(field => ({ [field]: sanitized[field] }));

        if (uniqueChecks.length > 0) {
          const conflict = await collection.findOne({ $or: uniqueChecks });
          if (conflict) {
            const conflictField = CONFIG.uniqueFields.find(f => conflict[f] === sanitized[f]);
            // A public form must not reveal whether an address is already on the
            // list: answer exactly like a fresh sign-up so the visitor sees the
            // same thank-you either way. The manager keeps the honest 409.
            if (CONFIG.publicDuplicateAsSuccess && !isSessionValid(request)) {
              return NextResponse.json(publicCreateResponse(), { status: 201 });
            }
            return NextResponse.json(
              { message: `${conflictField} already exists`, field: conflictField },
              { status: 409 }
            );
          }
        }
      }

      const insertResult = await collection.insertOne(sanitized);

      // Apply afterCreate hook
      if (CONFIG.afterCreate) {
        try {
          await CONFIG.afterCreate(sanitized, insertResult);
        } catch (hookError) {
          console.error(`[${CONFIG.collectionName} POST] afterCreate hook error:`, hookError.message);
        }
      }

      let responseData = mapIdForResponse({ ...sanitized, _id: insertResult.insertedId });
      if (CONFIG.transformResponse) {
        responseData = await CONFIG.transformResponse(responseData);
      }

      // A new row changes every cached list of this collection.
      dropListCache();

      // Anonymous callers get one reply shape for a first and a repeat sign-up.
      if (CONFIG.publicDuplicateAsSuccess && !isSessionValid(request)) {
        return NextResponse.json(publicCreateResponse(), { status: 201 });
      }

      return NextResponse.json(
        { message: 'Created successfully', id: insertResult.insertedId, data: responseData },
        { status: 201 }
      );
    } catch (error) {
      console.error(`[${CONFIG.collectionName} POST] Error:`, error.message);

      if (error.code === 11000) {
        return NextResponse.json(
          { message: 'Duplicate entry detected' },
          { status: 409 }
        );
      }

      return NextResponse.json(
        { message: 'Failed to create item' },
        { status: 500 }
      );
    }
  }

  // ─── PUT ───

  async function PUT(request) {
    const denied = writeGuard(request);
    if (denied) return denied;
    try {
      const collection = await getCollection();
      const { searchParams } = new URL(request.url);
      const id = searchParams.get('id');

      if (!id || !ObjectId.isValid(id)) {
        return NextResponse.json(
          { message: 'Valid ID is required', receivedId: id },
          { status: 400 }
        );
      }

      let rawData;
      try {
        rawData = await request.json();
      } catch (parseError) {
        return NextResponse.json(
          { message: 'Invalid JSON in request body', error: parseError.message },
          { status: 400 }
        );
      }

      // Auto-fill artist
      rawData = await applyAutoFillArtist(rawData);

      // Drop keys outside the collection whitelist instead of failing the save.
      // A whole-row payload used to return 200 while sanitizeData discarded every
      // field, so nothing was written and the caller believed it worked.
      const PID_KEYS = ["_id", "id", "updatedAt", "createdAt"];
      const allowedFields = new Set([...(CONFIG.validFields || []), ...PID_KEYS]);
      const droppedKeys = Object.keys(rawData || {}).filter((k) => !allowedFields.has(k));
      if (droppedKeys.length) {
        for (const k of droppedKeys) delete rawData[k];
        console.log("[api_shell] dropped unknown field(s) for " + CONFIG.collectionName + ": " + droppedKeys.join(", "));
      }

      // Check if document exists
      const existing = await collection.findOne({ _id: new ObjectId(id) });
      if (!existing) {
        return NextResponse.json(
          { message: 'Item not found', id },
          { status: 404 }
        );
      }

      // Validate the RAW body before the hook normalises it (see POST note).
      if (CONFIG.customValidation) {
        const pre = await CONFIG.customValidation(rawData, 'update');
        if (!pre.valid) {
          return NextResponse.json({ message: pre.error || 'Validation failed' }, { status: 400 });
        }
      }

      // Apply beforeUpdate hook
      if (CONFIG.beforeUpdate) {
        rawData = await CONFIG.beforeUpdate(id, rawData, existing);
      }

      // `mark` is JSON now — normalise it, preserving existing page hides when
      // a plain scalar (form) value was submitted.
      rawData = normalizeMarkField(CONFIG, rawData, existing?.mark ?? null);

      // Sanitize and prepare update data
      const sanitizeResult = sanitizeData(CONFIG, rawData, { isUpdate: true });
      const { _id, id: idField, ...updateData } = sanitizeResult;
      if (!Object.keys(updateData).length) {
        return NextResponse.json({ message: "没有可保存的内容，请检查填写的字段" }, { status: 400 });
      }
      updateData.updatedAt = getCurrentFormattedDate();

      // Custom validation
      if (CONFIG.customValidation) {
        const validationResult = await CONFIG.customValidation(updateData, 'update');
        if (!validationResult.valid) {
          return NextResponse.json(
            { message: validationResult.error || 'Validation failed' },
            { status: 400 }
          );
        }
      }

      // Check unique fields (excluding current document)
      if (CONFIG.uniqueFields.length > 0) {
        const uniqueChecks = CONFIG.uniqueFields
          .filter(field => updateData[field] !== undefined && updateData[field] !== null)
          .map(field => ({
            [field]: updateData[field],
            _id: { $ne: new ObjectId(id) }
          }));

        if (uniqueChecks.length > 0) {
          const conflict = await collection.findOne({ $or: uniqueChecks });
          if (conflict) {
            const conflictField = CONFIG.uniqueFields.find(f =>
              conflict[f] === updateData[f] && updateData[f] !== undefined
            );
            return NextResponse.json(
              { message: `${conflictField} already exists`, field: conflictField },
              { status: 409 }
            );
          }
        }
      }

      // Update document
      const result = await collection.updateOne(
        { _id: new ObjectId(id) },
        { $set: updateData }
      );

      if (result.matchedCount === 0) {
        return NextResponse.json({ message: 'Item not found during update' }, { status: 404 });
      }

      // Apply afterUpdate hook
      if (CONFIG.afterUpdate) {
        try {
          await CONFIG.afterUpdate(id, updateData, result);
        } catch (hookError) {
          console.error(`[${CONFIG.collectionName} PUT] afterUpdate hook error:`, hookError.message);
        }
      }

      // Fetch and return updated document
      const updated = await collection.findOne({ _id: new ObjectId(id) });
      let responseData = mapIdForResponse(updated);
      if (CONFIG.transformResponse) {
        responseData = await CONFIG.transformResponse(responseData);
      }

      dropListCache();

      return NextResponse.json(
        { message: 'Updated successfully', modified: result.modifiedCount > 0, data: responseData },
        {
          status: 200,
          headers: {
            'Cache-Control': 'no-store, no-cache, must-revalidate',
            'Pragma': 'no-cache',
            'Expires': '0'
          }
        }
      );
    } catch (error) {
      console.error(`[${CONFIG.collectionName} PUT] Error:`, error.message);
      return NextResponse.json(
        { message: 'Failed to update' },
        { status: 500 }
      );
    }
  }

  // ─── DELETE ───

  async function DELETE(request) {
    const denied = writeGuard(request);
    if (denied) return denied;
    try {
      const collection = await getCollection();
      const { searchParams } = new URL(request.url);
      const id = searchParams.get('id');
      const ids = searchParams.get('ids')?.split(',').filter(Boolean) || [];

      // Single delete
      if (id) {
        if (!ObjectId.isValid(id)) {
          return NextResponse.json({ message: 'Invalid ID format' }, { status: 400 });
        }

        if (CONFIG.beforeDelete) {
          await CONFIG.beforeDelete(id);
        }

        const filter = { _id: new ObjectId(id) };

        if (CONFIG.enableSoftDelete) {
          const result = await collection.updateOne(filter, { $set: { deletedAt: getCurrentFormattedDate() } });
          if (result.matchedCount === 0) {
            return NextResponse.json({ message: 'Item not found' }, { status: 404 });
          }
          if (CONFIG.afterDelete) await CONFIG.afterDelete(id, result);
          dropListCache();
          return NextResponse.json({ message: 'Soft deleted successfully' }, { status: 200 });
        } else {
          const result = await collection.deleteOne(filter);
          if (result.deletedCount === 0) {
            return NextResponse.json({ message: 'Item not found' }, { status: 404 });
          }
          if (CONFIG.afterDelete) await CONFIG.afterDelete(id, result);
          dropListCache();
          return NextResponse.json({ message: 'Deleted successfully' }, { status: 200 });
        }
      }

      // Bulk delete
      if (ids.length > 0 && CONFIG.enableBulkOperations) {
        const validIds = ids.filter(i => ObjectId.isValid(i));
        if (validIds.length === 0) {
          return NextResponse.json({ message: 'No valid IDs provided' }, { status: 400 });
        }

        const filter = { _id: { $in: validIds.map(i => new ObjectId(i)) } };

        if (CONFIG.enableSoftDelete) {
          const result = await collection.updateMany(filter, { $set: { deletedAt: getCurrentFormattedDate() } });
          dropListCache();
          return NextResponse.json({ message: 'Soft deleted successfully', count: result.modifiedCount }, { status: 200 });
        } else {
          const result = await collection.deleteMany(filter);
          dropListCache();
          return NextResponse.json({ message: 'Deleted successfully', count: result.deletedCount }, { status: 200 });
        }
      }

      return NextResponse.json({ message: 'ID or IDs parameter required' }, { status: 400 });
    } catch (error) {
      console.error(`[${CONFIG.collectionName} DELETE] Error:`, error.message);
      return NextResponse.json(
        { message: 'Failed to delete' },
        { status: 500 }
      );
    }
  }

  return { GET, POST, PUT, DELETE };
}
