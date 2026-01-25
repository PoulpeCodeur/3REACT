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