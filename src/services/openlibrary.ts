import axios from 'axios';
import type { SearchResponse, WorkDetail, AuthorDetail } from '../types';

const api = axios.create({
  baseURL: 'https://openlibrary.org',
  headers: {
    'Accept': 'application/json',
  },
});

export async function searchBooks(query: string, page: number = 1, limit: number = 20): Promise<SearchResponse> {
  const response = await api.get('/search.json', {
    params: {
      q: query,
      page,
      limit,
      fields: 'key,title,author_name,author_key,cover_i,first_publish_year,edition_count,language,subject,publisher,isbn,has_fulltext,public_scan_b,ia,ratings_average,ratings_count',
    },
  });
  return response.data;
}

export interface AdvancedSearchParams {
  title?: string;
  author?: string;
  isbn?: string;
  subject?: string;
  publisher?: string;
  yearFrom?: number;
  yearTo?: number;
  language?: string;
  has_fulltext?: boolean;
  page?: number;
  limit?: number;
}

export function buildAdvancedParams(params: AdvancedSearchParams) {
  const p: Record<string, any> = {};
  
  // Paramètres directs (fonctionnent bien avec l'API)
  if (params.title) p.title = params.title;
  if (params.author) p.author = params.author;
  if (params.isbn) p.isbn = params.isbn;
  if (params.subject) p.subject = params.subject;
  if (params.publisher) p.publisher = params.publisher;
  if (params.has_fulltext !== undefined) p.has_fulltext = params.has_fulltext;
  if (params.yearFrom) p.first_publish_year = params.yearFrom;
  
  const qParts: string[] = [];
  
  if (params.language) {
    qParts.push(`language:${params.language}`);
  }
  
  const hasOtherParams = params.title || params.author || params.isbn || 
                         params.subject || params.publisher || params.yearFrom;
  
  if (qParts.length > 0) {
    if (!hasOtherParams) {
      qParts.unshift('*');
    }
    p.q = qParts.join(' ');
  }

  p.page = params.page || 1;
  p.limit = params.limit || 20;
  p.fields = 'key,title,author_name,author_key,cover_i,first_publish_year,edition_count,language,subject,publisher,isbn,has_fulltext,public_scan_b,ia,ratings_average,ratings_count';

  return p;
}

export async function advancedSearch(params: AdvancedSearchParams): Promise<SearchResponse> {
  const response = await api.get('/search.json', {
    params: buildAdvancedParams(params),
  });
  return response.data;
}

export interface RecentChange {
  id: string;
  kind: string;
  timestamp: string;
  comment?: string;
  author?: {
    key: string;
  };
  changes: Array<{
    key: string;
    revision: number;
  }>;
}

export async function getRecentChanges(limit: number = 10, kind?: string): Promise<RecentChange[]> {
  const url = kind ? `/recentchanges/${kind}.json` : '/recentchanges.json';
  const response = await api.get<RecentChange[]>(url, {
    params: {
      limit,
      bot: false,
    },
  });
  return response.data;
}

export async function getWork(workId: string): Promise<WorkDetail> {
  const response = await api.get<WorkDetail>(`/works/${workId}.json`);
  return response.data;
}

export async function getAuthor(authorKey: string): Promise<AuthorDetail> {
  const key = authorKey.startsWith('/authors/')
    ? `${authorKey}.json`
    : `/authors/${authorKey}.json`;

  const response = await api.get<AuthorDetail>(key);
  return response.data;
}
