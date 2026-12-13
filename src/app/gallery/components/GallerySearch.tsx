'use client';

import { useEffect, useState } from 'react';
import type { EventDetailsDTO, GalleryAlbumDTO } from '@/types';
import PublicListSearchCombobox from '@/components/public/PublicListSearchCombobox';

type GallerySearchItem = (GalleryAlbumDTO | EventDetailsDTO) & Record<string, unknown>;

interface GallerySearchProps {
  onSearch: (filters: {
    searchTerm: string;
    startDate?: string;
    endDate?: string;
  }) => void;
  loading?: boolean;
  placeholder?: string;
  committedSearchTerm?: string;
  committedStartDate?: string;
  committedEndDate?: string;
  items?: GallerySearchItem[];
  localItems?: GallerySearchItem[];
  searchRemote?: (query: string) => Promise<GallerySearchItem[]>;
  mode?: 'albums' | 'events';
}

export function GallerySearch({
  onSearch,
  loading = false,
  placeholder = 'Search by title…',
  committedSearchTerm = '',
  committedStartDate,
  committedEndDate,
  items = [],
  localItems,
  searchRemote,
}: GallerySearchProps) {
  const suggestionItems = localItems && localItems.length > 0 ? localItems : items;
  const [searchDraft, setSearchDraft] = useState(committedSearchTerm);
  const [startDate, setStartDate] = useState(committedStartDate ?? '');
  const [endDate, setEndDate] = useState(committedEndDate ?? '');

  useEffect(() => {
    setSearchDraft(committedSearchTerm);
  }, [committedSearchTerm]);

  useEffect(() => {
    setStartDate(committedStartDate ?? '');
  }, [committedStartDate]);

  useEffect(() => {
    setEndDate(committedEndDate ?? '');
  }, [committedEndDate]);

  const applySearch = (term: string) => {
    onSearch({
      searchTerm: term.trim(),
      startDate: startDate || undefined,
      endDate: endDate || undefined,
    });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    applySearch(searchDraft);
  };

  const handleClear = () => {
    setSearchDraft('');
    setStartDate('');
    setEndDate('');
    onSearch({
      searchTerm: '',
      startDate: undefined,
      endDate: undefined,
    });
  };

  const hasFilters = Boolean(committedSearchTerm || startDate || endDate);

  return (
    <form className="mh-events-search" onSubmit={handleSubmit}>
      <div>
        <label htmlFor="gallerySearchTitle">Search by Title</label>
        <PublicListSearchCombobox<GallerySearchItem>
          items={suggestionItems}
          committedValue={committedSearchTerm}
          onCommit={(value) => {
            setSearchDraft(value);
            applySearch(value);
          }}
          onInputChange={setSearchDraft}
          inputId="gallerySearchTitle"
          placeholder={placeholder}
          disabled={loading && suggestionItems.length === 0}
          searchRemote={searchRemote}
          getSearchFields={(item) => [
            item.searchText,
            item.title,
            'description' in item ? item.description : undefined,
            'caption' in item ? item.caption : undefined,
            'location' in item ? item.location : undefined,
            'eventLocation' in item ? item.eventLocation : undefined,
            item.id,
          ]}
          getCommitValue={(item) => item.title || ''}
          formatPrimary={(item) => item.title || 'Untitled'}
          formatSecondary={(item) => {
            if ('albumYear' in item && item.albumYear) return String(item.albumYear);
            if ('startDate' in item && item.startDate) return String(item.startDate);
            if ('eventDateStart' in item && item.eventDateStart) return String(item.eventDateStart);
            return '';
          }}
        />
      </div>

      <div>
        <label>Date Range</label>
        <div className="mh-events-search-dates">
          <div>
            <label htmlFor="gallerySearchDateFrom">From</label>
            <input
              type="date"
              id="gallerySearchDateFrom"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              disabled={loading}
            />
          </div>
          <div>
            <label htmlFor="gallerySearchDateTo">To</label>
            <input
              type="date"
              id="gallerySearchDateTo"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              disabled={loading}
            />
          </div>
        </div>
      </div>

      <div className="mh-events-search-actions mh-gallery-search-actions">
        <button
          type="submit"
          disabled={loading}
          className="mh-btn mh-btn-primary mh-gallery-action-btn"
          title="Search"
          aria-label="Search"
        >
          <svg fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
            />
          </svg>
          {loading ? 'Searching…' : 'Search'}
        </button>
        <button
          type="button"
          onClick={handleClear}
          className="mh-btn mh-btn-calendar mh-gallery-action-btn"
          title="Clear"
          aria-label="Clear search"
          disabled={loading && !hasFilters}
        >
          <svg fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M6 18L18 6M6 6l12 12"
            />
          </svg>
          Clear
        </button>
      </div>

      {hasFilters && (
        <p className="mh-events-search-active">
          <strong>Search active:</strong>
          {committedSearchTerm && ` Title contains "${committedSearchTerm}"`}
          {committedSearchTerm && (startDate || endDate) && ' and'}
          {startDate && endDate && ` date between "${startDate}" and "${endDate}"`}
          {startDate && !endDate && ` date from "${startDate}" onwards`}
          {!startDate && endDate && ` date until "${endDate}"`}
        </p>
      )}
    </form>
  );
}
