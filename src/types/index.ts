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