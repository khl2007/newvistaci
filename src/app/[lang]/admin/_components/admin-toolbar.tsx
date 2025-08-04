
'use client';

import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { useDebouncedCallback } from 'use-debounce';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Button } from '@/components/ui/button';
import { Search, FileDown, Loader2 } from 'lucide-react';
import { DateRangePicker } from './date-range-picker';
import { useState } from 'react';

interface AdminToolbarProps {
  searchPlaceholder?: string;
  filterName?: string;
  filterOptions?: { label: string; value: string }[];
  showDateFilter?: boolean;
  onExport?: () => Promise<void>;
}

export function AdminToolbar({
  searchPlaceholder = 'Search...',
  filterName,
  filterOptions,
  showDateFilter = false,
  onExport,
}: AdminToolbarProps) {
  const searchParams = useSearchParams();
  const pathname = usePathname();
  const { replace } = useRouter();
  const [isExporting, setIsExporting] = useState(false);

  const handleSearch = useDebouncedCallback((term: string) => {
    const params = new URLSearchParams(searchParams);
    params.set('page', '1');
    if (term) {
      params.set('q', term);
    } else {
      params.delete('q');
    }
    replace(`${pathname}?${params.toString()}`);
  }, 300);

  const handleFilterChange = (value: string) => {
    if (!filterName) return;
    const params = new URLSearchParams(searchParams);
    params.set('page', '1');
    if (value && value !== 'all') {
      params.set(filterName, value);
    } else {
      params.delete(filterName);
    }
    replace(`${pathname}?${params.toString()}`);
  };

  const handleExportClick = async () => {
    if (!onExport) return;
    setIsExporting(true);
    await onExport();
    setIsExporting(false);
  };

  return (
    <div className="flex flex-col md:flex-row items-center gap-4 mb-4">
      <div className="relative flex-1 w-full">
        <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
        <Input
          type="search"
          placeholder={searchPlaceholder}
          className="w-full rounded-lg bg-background pl-8"
          onChange={(e) => handleSearch(e.target.value)}
          defaultValue={searchParams.get('q')?.toString()}
        />
      </div>
      <div className="flex w-full md:w-auto items-center gap-4">
        {filterName && filterOptions && (
          <Select
            onValueChange={handleFilterChange}
            defaultValue={searchParams.get(filterName)?.toString() || 'all'}
          >
            <SelectTrigger className="w-full md:w-[180px]">
              <SelectValue placeholder="Filter by..." />
            </SelectTrigger>
            <SelectContent>
              {filterOptions.map((option) => (
                <SelectItem key={option.value} value={option.value}>
                  {option.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        )}
        {showDateFilter && <DateRangePicker />}
        {onExport && (
          <Button variant="outline" onClick={handleExportClick} disabled={isExporting}>
            {isExporting ? (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            ) : (
                <FileDown className="mr-2 h-4 w-4" />
            )}
            Export
          </Button>
        )}
      </div>
    </div>
  );
}
