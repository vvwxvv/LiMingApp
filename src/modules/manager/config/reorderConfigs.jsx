// ======================== 各 Schema 重排序配置（基于 Prisma 模型） ========================

// ---------- Artwork ----------
export const artworkReorderConfig = {
  schemaName: 'artwork',
  pageTitleKey: 'artworkOrderManagement',
  displayFields: ['title', 'artist', 'type', 'year'],
  sortFields: ['year', 'type', 'artist'],
  groupFields: ['type', 'language'],
  sortTypes: {
    year: 'string',
    type: 'string',
    artist: 'string',
    language: 'string',
  },
  titleField: 'title',
  artistField: 'artist',
  yearField: 'year',
  seriesField: 'series',
  groupTitleTemplate: 'Type: {groupKey} ({count} artworks)',
  noGroupLabel: 'No Type',
  apiEndpoint: '/api/artwork/reorder',
};

// ---------- Video ----------


// ---------- Web ----------


// ---------- Writing ----------
export const writingReorderConfig = {
  schemaName: 'writing',
  pageTitleKey: 'writingReorderManager',
  displayFields: ['title', 'author', 'category', 'status', 'year'],
  sortFields: ['year', 'category', 'status'],
  groupFields: ['category', 'status', 'author'],
  sortTypes: {
    year: 'string',
    category: 'string',
    status: 'string',
    author: 'string',
  },
  titleField: 'title',
  subtitleField: 'subtitle',
  artistField: 'author',
  yearField: 'year',
  categoryField: 'category',
  statusField: 'status',
  groupTitleTemplate: 'Category: {groupKey} ({count} writings)',
  noGroupLabel: 'No Category',
  apiEndpoint: '/api/writing/reorder',
};

// ---------- Image ----------


// ---------- Event ----------
export const eventReorderConfig = {
  schemaName: 'event',
  pageTitleKey: 'eventOrderManagement',
  displayFields: ['title', 'type', 'year', 'venue'],
  sortFields: ['year', 'type', 'venue'],
  groupFields: ['type', 'venue'],
  sortTypes: {
    year: 'string',
    type: 'string',
    venue: 'string',
  },
  titleField: 'title',
  artistField: null,
  yearField: 'year',
  seriesField: null,
  groupTitleTemplate: 'Type: {groupKey} ({count} events)',
  noGroupLabel: 'No Type',
  apiEndpoint: '/api/event/reorder',
};

// ---------- Exhibition ----------
export const exhibitionReorderConfig = {
  schemaName: 'exhibition',
  pageTitleKey: 'exhibitionOrderManagement',
  displayFields: ['title', 'type', 'year', 'venue', 'organiser'],
  sortFields: ['year', 'type', 'venue'],
  groupFields: ['type', 'venue'],
  sortTypes: {
    year: 'string',
    type: 'string',
    venue: 'string',
    organiser: 'string',
  },
  titleField: 'title',
  subtitleField: 'subtitle',
  artistField: 'curator',
  yearField: 'year',
  seriesField: null,
  groupTitleTemplate: 'Type: {groupKey} ({count} exhibitions)',
  noGroupLabel: 'No Type',
  apiEndpoint: '/api/exhibition/reorder',
};

// ---------- Fair ----------


// ---------- About ----------
export const aboutReorderConfig = {
  schemaName: 'about',
  pageTitleKey: 'aboutOrderManagement',
  displayFields: ['artist', 'caption', 'language'],
  sortFields: ['language', 'artist'],
  groupFields: ['language'],
  sortTypes: {
    language: 'string',
    artist: 'string',
  },
  titleField: 'caption',
  artistField: 'artist',
  yearField: null,
  seriesField: null,
  groupTitleTemplate: 'Language: {groupKey} ({count} about items)',
  noGroupLabel: 'No Language',
  apiEndpoint: '/api/about/reorder',
};

// ---------- Enquire ----------
export const enquireReorderConfig = {
  schemaName: 'enquire',
  pageTitleKey: 'enquireOrderManagement',
  displayFields: ['name', 'email', 'status', 'createdAt'],
  sortFields: ['status', 'createdAt', 'name'],
  groupFields: ['status'],
  sortTypes: {
    status: 'string',
    createdAt: 'string',
    name: 'string',
  },
  titleField: 'name',
  subtitleField: 'email',
  artistField: null,
  yearField: null,
  seriesField: null,
  statusField: 'status',
  groupTitleTemplate: 'Status: {groupKey} ({count} enquiries)',
  noGroupLabel: 'No Status',
  apiEndpoint: '/api/enquire/reorder',
};

// ---------- Subscribe ----------


// ======================== Bibliography（新增） ========================
export const bibliographyReorderConfig = {
  schemaName: 'bibliography',
  pageTitleKey: 'bibliographyOrderManagement',
  displayFields: ['title', 'subtitle', 'author', 'type', 'year'],
  sortFields: ['year', 'type', 'author', 'title'],
  groupFields: ['type', 'author', 'year'],
  sortTypes: {
    year: 'string',
    type: 'string',
    author: 'string',
    title: 'string',
  },
  titleField: 'title',
  subtitleField: 'subtitle',
  artistField: 'author',      // 映射为作者
  yearField: 'year',
  seriesField: null,          // 无系列
  groupTitleTemplate: 'Type: {groupKey} ({count} bibliographies)',
  noGroupLabel: 'No Type',
  apiEndpoint: '/api/bibliography/reorder',
};

// ======================== Series（新增） ========================
export const seriesReorderConfig = {
  schemaName: 'series',
  pageTitleKey: 'seriesOrderManagement',
  displayFields: ['title', 'artist', 'type', 'medium', 'year'],
  sortFields: ['year', 'type', 'artist', 'title'],
  groupFields: ['type', 'artist', 'year'],
  sortTypes: {
    year: 'string',
    type: 'string',
    artist: 'string',
    title: 'string',
  },
  titleField: 'title',
  subtitleField: 'medium',
  artistField: 'artist',      // 映射为艺术家
  yearField: 'year',
  seriesField: null,          // 无系列
  groupTitleTemplate: 'Type: {groupKey} ({count} series)',
  noGroupLabel: 'No Type',
  apiEndpoint: '/api/series/reorder',
};
