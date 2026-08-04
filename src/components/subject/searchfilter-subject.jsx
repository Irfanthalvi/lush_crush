"use client";

import React, { useMemo } from "react";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import TopActionButtons from "./top-action-buttons";

const SearchFilterSubject = React.memo(({
  search,
  setSearch,
  filter,
  setFilter,
  subjects,
}) => {
  // Unique titles from the data (product names)
  const uniqueTitles = useMemo(
    () => Array.from(new Set(subjects.map((sub) => sub.title))),
    [subjects]
  );

  return (
    <div className="sticky top-[75px] z-20 w-full mb-6 pb-4 pt-2 bg-background/95 backdrop-blur-md border-b border-border/80 transition-all">
      {/* Top POS Action Buttons */}
      <TopActionButtons />

      {/* Search and Filter Inputs */}
      <div className="w-full flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        {/* Search Input */}
        <div className="w-full sm:w-56">
          <Input
            type="text"
            placeholder="Search items..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="
              w-full h-10 rounded-md
              border border-border 
              bg-background
              text-foreground
              hover:border-border 
              active:border-border 
              focus-visible:ring-0 
              focus-visible:border-ring
              transition-none
            "
          />
        </div>

        {/* Filter Dropdown - by product title */}
        <div className="w-full sm:w-56">
          <Select value={filter} onValueChange={setFilter}>
            <SelectTrigger
              className="
                w-full h-10 rounded-md 
                border border-border 
                bg-background 
                text-foreground
                hover:border-border 
                active:border-border 
                focus:ring-0 
                focus:border-ring
                transition-none 
                cursor-pointer
              "
            >
              <SelectValue placeholder="Filter by item" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all" className="cursor-pointer">
                All Items
              </SelectItem>
              {uniqueTitles.map((title) => (
                <SelectItem
                  key={title}
                  value={title.toLowerCase()}
                  className="cursor-pointer"
                >
                  {title}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>
    </div>
  );
});

SearchFilterSubject.displayName = "SearchFilterSubject";

export default SearchFilterSubject;
