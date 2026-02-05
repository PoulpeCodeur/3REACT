export interface BookSearchResult {
  key: string;
  title: string;
  author_name?: string[];
  author_key?: string[];
  cover_i?: number;
  first_publish_year?: number;
  edition_count?: number;
  language?: string[];
  subject?: string[];
  publisher?: string[];
  isbn?: string[];
  has_fulltext?: boolean;
  public_scan_b?: boolean;
  ia?: string[];
  ratings_average?: number;
  ratings_count?: number;
}

export interface SearchResponse {
  numFound: number;
  start: number;
  docs: BookSearchResult[];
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

export interface WorkDetail {
  key: string;
  title: string;
  description?: string | { value: string };
  covers?: number[];
  subjects?: string[];
  first_publish_date?: string;
  authors?: { author: { key: string } }[];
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

export interface AuthorDetail {
  key: string;
  name?: string;
  personal_name?: string;
}

export type WikiSummary = {
  title: string;
  extract: string;
  thumbnail?: string;
  url: string;
  lang: 'fr' | 'en';
};