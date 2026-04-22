import React from 'react';
import Icon from '../../../components/AppIcon';
import Button from '../../../components/ui/Button';
import Select from '../../../components/ui/Select';
import Input from '../../../components/ui/Input';

const FilterPanel = ({
  filters,
  onFilterChange,
  onClearFilters,
  resultsCount,
  isMobileFilterOpen,
  onCloseMobileFilter
}) => {
  const categoryOptions = [
    { value: 'all', label: 'All Categories' },
    { value: 'networking', label: 'Networking Mixer' },
    { value: 'workshop', label: 'Workshop' },
    { value: 'pitch', label: 'Pitch Competition' },
    { value: 'meetup', label: 'Industry Meetup' },
    { value: 'webinar', label: 'Webinar' },
    { value: 'conference', label: 'Conference' }
  ];

  const locationOptions = [
    { value: 'all', label: 'All Locations' },
    { value: 'virtual', label: 'Virtual Only' },
    { value: 'new-york', label: 'New York, NY' },
    { value: 'san-francisco', label: 'San Francisco, CA' },
    { value: 'los-angeles', label: 'Los Angeles, CA' },
    { value: 'chicago', label: 'Chicago, IL' },
    { value: 'boston', label: 'Boston, MA' },
    { value: 'austin', label: 'Austin, TX' }
  ];

  const priceOptions = [
    { value: 'all', label: 'All Events' },
    { value: 'free', label: 'Free Only' },
    { value: 'paid', label: 'Paid Only' }
  ];

  const dateOptions = [
    { value: 'all', label: 'All Dates' },
    { value: 'today', label: 'Today' },
    { value: 'tomorrow', label: 'Tomorrow' },
    { value: 'this-week', label: 'This Week' },
    { value: 'this-month', label: 'This Month' },
    { value: 'next-month', label: 'Next Month' }
  ];

  const handleFilterChange = (key, value) => {
    onFilterChange({ ...filters, [key]: value });
  };

  const hasActiveFilters = Object.values(filters)?.some(value => value !== 'all' && value !== '');

  return (
    <div className={`bg-card border border-border rounded-lg ${isMobileFilterOpen ? 'block' : 'hidden lg:block'}`}>
      <div className="p-4 border-b border-border flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Icon name="Filter" size={20} className="text-primary" />
          <h3 className="font-semibold text-foreground">Filters</h3>
        </div>
        {isMobileFilterOpen && (
          <button
            onClick={onCloseMobileFilter}
            className="lg:hidden p-1 hover:bg-muted rounded transition-smooth"
          >
            <Icon name="X" size={20} />
          </button>
        )}
      </div>
      <div className="p-4 space-y-4">
        <Input
          type="search"
          placeholder="Search events..."
          value={filters?.search}
          onChange={(e) => handleFilterChange('search', e?.target?.value)}
          className="w-full"
        />

        <Select
          label="Date Range"
          options={dateOptions}
          value={filters?.date}
          onChange={(value) => handleFilterChange('date', value)}
        />

        <Select
          label="Category"
          options={categoryOptions}
          value={filters?.category}
          onChange={(value) => handleFilterChange('category', value)}
        />

        <Select
          label="Location"
          options={locationOptions}
          value={filters?.location}
          onChange={(value) => handleFilterChange('location', value)}
          searchable
        />

        <Select
          label="Price"
          options={priceOptions}
          value={filters?.price}
          onChange={(value) => handleFilterChange('price', value)}
        />

        <div className="pt-4 border-t border-border space-y-3">
          <div className="flex items-center justify-between text-sm">
            <span className="text-muted-foreground">Results</span>
            <span className="font-semibold text-foreground">{resultsCount} events</span>
          </div>

          {hasActiveFilters && (
            <Button
              variant="outline"
              fullWidth
              onClick={onClearFilters}
              iconName="X"
              iconPosition="left"
              iconSize={16}
            >
              Clear All Filters
            </Button>
          )}
        </div>
      </div>
    </div>
  );
};

export default FilterPanel;