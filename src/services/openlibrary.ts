import axios from 'axios';
import type { SearchResponse } from '../types';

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
      lang: 'fr',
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
  if (params.title) p.title = params.title;
  if (params.author) p.author = params.author;
  if (params.isbn) p.isbn = params.isbn;
  if (params.subject) p.subject = params.subject;
  if (params.publisher) p.publisher = params.publisher;
  if (params.language) p.language = params.language;
  if (params.has_fulltext !== undefined) p.has_fulltext = params.has_fulltext;
  if (params.yearFrom) p.first_publish_year = params.yearFrom;

  p.page = params.page || 1;
  p.limit = params.limit || 20;
  p.lang = 'fr';
  p.fields = 'key,title,author_name,author_key,cover_i,first_publish_year,edition_count,language,subject,publisher,isbn,has_fulltext,public_scan_b,ia,ratings_average,ratings_count';

  return p;
}

export async function advancedSearch(params: AdvancedSearchParams): Promise<SearchResponse> {
  const response = await api.get('/search.json', {
    params: buildAdvancedParams(params),
  });
  return response.data;
}