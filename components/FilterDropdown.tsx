'use client'

import { useState } from "react"
import { ChevronDown, X } from "lucide-react"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { Button } from "@/components/ui/button"
import { Separator } from "@/components/ui/separator"

export interface FilterState {
  location: string
  ageRanges: string[]
  interests: string[]
}

interface FilterDropdownProps {
  onApplyFilters: (filters: FilterState) => void
  initialFilters?: FilterState
}

const US_STATES = [
  "Alabama", "Alaska", "Arizona", "Arkansas", "California", "Colorado",
  "Connecticut", "Delaware", "Florida", "Georgia", "Hawaii", "Idaho",
  "Illinois", "Indiana", "Iowa", "Kansas", "Kentucky", "Louisiana",
  "Maine", "Maryland", "Massachusetts", "Michigan", "Minnesota",
  "Mississippi", "Missouri", "Montana", "Nebraska", "Nevada",
  "New Hampshire", "New Jersey", "New Mexico", "New York",
  "North Carolina", "North Dakota", "Ohio", "Oklahoma", "Oregon",
  "Pennsylvania", "Rhode Island", "South Carolina", "South Dakota",
  "Tennessee", "Texas", "Utah", "Vermont", "Virginia", "Washington",
  "West Virginia", "Wisconsin", "Wyoming"
]

const AGE_RANGES = [
  "0-3 years",
  "4-7 years",
  "8-12 years",
  "13-17 years"
]

const INTERESTS = [
  "Toys & Games",
  "Books",
  "Sports & Outdoors",
  "Arts & Crafts",
  "Electronics",
  "Clothing",
  "School Supplies",
  "Music"
]

export default function FilterDropdown({ onApplyFilters, initialFilters }: FilterDropdownProps) {
  const [open, setOpen] = useState(false)
  const [filters, setFilters] = useState<FilterState>(
    initialFilters || {
      location: "",
      ageRanges: [],
      interests: []
    }
  )

  const toggleAgeRange = (age: string) => {
    setFilters({
      ...filters,
      ageRanges: filters.ageRanges.includes(age)
        ? filters.ageRanges.filter((a) => a !== age)
        : [...filters.ageRanges, age]
    })
  }

  const toggleInterest = (interest: string) => {
    setFilters({
      ...filters,
      interests: filters.interests.includes(interest)
        ? filters.interests.filter((i) => i !== interest)
        : [...filters.interests, interest]
    })
  }

  const handleApply = () => {
    onApplyFilters(filters)
    setOpen(false)
  }

  const handleClear = () => {
    const clearedFilters = {
      location: "",
      ageRanges: [],
      interests: []
    }
    setFilters(clearedFilters)
    onApplyFilters(clearedFilters)
  }

  const hasActiveFilters = filters.location !== "" || filters.ageRanges.length > 0 || filters.interests.length > 0

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          variant="outline"
          className="bg-gray-800/90 backdrop-blur-sm border-gray-700 text-white hover:bg-gray-700/90 hover:text-white rounded-full px-6 py-2.5 text-base font-medium"
        >
          Filter Search
          {hasActiveFilters && (
            <span className="ml-2 px-1.5 py-0.5 bg-blue-600 text-white text-xs rounded-full">
              {(filters.location ? 1 : 0) + filters.ageRanges.length + filters.interests.length}
            </span>
          )}
          <ChevronDown className="w-4 h-4 ml-2" />
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-96 bg-gray-900 border-gray-700 text-white max-h-[80vh] overflow-y-auto" align="start">
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-semibold">Filter Search</h3>
            <button
              onClick={() => setOpen(false)}
              className="p-1 hover:bg-gray-800 rounded"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <Separator className="bg-gray-700" />

          {/* Location Filter */}
          <div className="space-y-2">
            <label className="text-sm font-medium text-gray-300">
              Location
            </label>
            <select
              value={filters.location}
              onChange={(e) => setFilters({ ...filters, location: e.target.value })}
              className="w-full px-3 py-2 bg-gray-800 border border-gray-700 rounded-md text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              <option value="">All states</option>
              {US_STATES.map((state) => (
                <option key={state} value={state}>
                  {state}
                </option>
              ))}
            </select>
          </div>

          <Separator className="bg-gray-700" />

          {/* Age Range Filter */}
          <div className="space-y-2">
            <label className="text-sm font-medium text-gray-300">
              Age Range
            </label>
            <div className="grid grid-cols-2 gap-2">
              {AGE_RANGES.map((age) => (
                <button
                  key={age}
                  onClick={() => toggleAgeRange(age)}
                  className={`p-2 rounded-md border-2 text-sm font-medium transition-all ${
                    filters.ageRanges.includes(age)
                      ? "border-blue-600 bg-blue-900/30 text-blue-300"
                      : "border-gray-700 hover:border-gray-600 hover:bg-gray-800 text-gray-300"
                  }`}
                >
                  {age}
                </button>
              ))}
            </div>
          </div>

          <Separator className="bg-gray-700" />

          {/* Interests Filter */}
          <div className="space-y-2">
            <label className="text-sm font-medium text-gray-300">
              Interests
            </label>
            <div className="grid grid-cols-2 gap-2">
              {INTERESTS.map((interest) => (
                <button
                  key={interest}
                  onClick={() => toggleInterest(interest)}
                  className={`p-2 rounded-md border-2 text-sm font-medium transition-all ${
                    filters.interests.includes(interest)
                      ? "border-blue-600 bg-blue-900/30 text-blue-300"
                      : "border-gray-700 hover:border-gray-600 hover:bg-gray-800 text-gray-300"
                  }`}
                >
                  {interest}
                </button>
              ))}
            </div>
          </div>

          <Separator className="bg-gray-700" />

          {/* Action Buttons */}
          <div className="flex gap-2">
            <Button
              onClick={handleClear}
              variant="outline"
              className="flex-1 bg-gray-800 border-gray-700 text-white hover:bg-gray-700 hover:text-white"
            >
              Clear All
            </Button>
            <Button
              onClick={handleApply}
              className="flex-1 bg-blue-600 hover:bg-blue-700 text-white"
            >
              Apply Filters
            </Button>
          </div>
        </div>
      </PopoverContent>
    </Popover>
  )
}
