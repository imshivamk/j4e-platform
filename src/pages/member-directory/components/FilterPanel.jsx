import React from 'react';
import Icon from '../../../components/AppIcon';
import Button from '../../../components/ui/Button';
import Select from '../../../components/ui/Select';
import Checkbox from '../../../components/ui/Checkbox';

const FilterPanel = ({
  filters,
  onFilterChange,
  onClearFilters,
  resultCount,
  isMobile,
  onClose,
  viewMode
}) => {
  const industryOptions = [
    { value: 'all', label: 'All Industries' },
    { value: 'technology', label: 'Technology' },
    { value: 'finance', label: 'Finance' },
    { value: 'healthcare', label: 'Healthcare' },
    { value: 'education', label: 'Education' },
    { value: 'retail', label: 'Retail & E-commerce' },
    { value: 'manufacturing', label: 'Manufacturing' },
    { value: 'consulting', label: 'Consulting' },
    { value: 'real-estate', label: 'Real Estate' },
    { value: 'marketing', label: 'Marketing & Advertising' }
  ];

  const businessStageOptions = [
    { value: 'all', label: 'All Stages' },
    { value: 'idea', label: 'Idea Stage' },
    { value: 'startup', label: 'Startup' },
    { value: 'growth', label: 'Growth Stage' },
    { value: 'established', label: 'Established' },
    { value: 'enterprise', label: 'Enterprise' }
  ];

  const locationOptions = [
    { value: 'all', label: 'All Locations' },
    { value: 'pune', label: 'Pune' },
    { value: 'mumbai', label: 'Mumbai' },
    { value: 'bangalore', label: 'Bangalore' },
    { value: 'delhi', label: 'Delhi' },
    { value: 'hyderabad', label: 'Hyderabad' },
    { value: 'chennai', label: 'Chennai' },
    { value: 'kolkata', label: 'Kolkata' },
    { value: 'ahmedabad', label: 'Ahmedabad' },
    { value: 'jaipur', label: 'Jaipur' },
    { value: 'indore', label: 'Indore' },
    { value: 'nagpur', label: 'Nagpur' }
  ];

  const availabilityOptions = [
    { value: 'available', label: 'Available' },
    { value: 'busy', label: 'Busy' },
    { value: 'unavailable', label: 'Unavailable' }
  ];

  const skillOptions = [
    'Business Development',
    'Marketing',
    'Sales',
    'Product Management',
    'Software Development',
    'Design',
    'Finance',
    'Operations',
    'Strategy',
    'Leadership'
  ];

  const memberSinceOptions = [
    { value: 'all', label: 'All Time' },
    { value: '2024', label: '2024' },
    { value: '2023', label: '2023' },
    { value: '2022', label: '2022' },
    { value: '2021', label: '2021' },
    { value: '2020', label: '2020 and earlier' }
  ];

  const turnoverOptions = [
    { value: 'all', label: 'All Ranges' },
    { value: '0-1m', label: '$0 - $1M' },
    { value: '1m-5m', label: '$1M - $5M' },
    { value: '5m-10m', label: '$5M - $10M' },
    { value: '10m-50m', label: '$10M - $50M' },
    { value: '50m+', label: '$50M+' }
  ];

  const yearsInServiceOptions = [
    { value: 'all', label: 'All' },
    { value: '0-2', label: '0-2 years' },
    { value: '3-5', label: '3-5 years' },
    { value: '6-10', label: '6-10 years' },
    { value: '10+', label: '10+ years' }
  ];

  const employeeCountOptions = [
    { value: 'all', label: 'All Sizes' },
    { value: '1-10', label: '1-10' },
    { value: '11-50', label: '11-50' },
    { value: '51-200', label: '51-200' },
    { value: '201-500', label: '201-500' },
    { value: '500+', label: '500+' }
  ];

  const handleSkillToggle = (skill) => {
    const currentSkills = filters?.skills || [];
    const newSkills = currentSkills?.includes(skill)
      ? currentSkills?.filter(s => s !== skill)
      : [...currentSkills, skill];
    onFilterChange('skills', newSkills);
  };

  const handleAvailabilityToggle = (availability) => {
    const currentAvailability = filters?.availability || [];
    const newAvailability = currentAvailability?.includes(availability)
      ? currentAvailability?.filter(a => a !== availability)
      : [...currentAvailability, availability];
    onFilterChange('availability', newAvailability);
  };

  const handleServiceToggle = (service) => {
    const currentServices = filters?.skills || [];
    const newServices = currentServices?.includes(service)
      ? currentServices?.filter(s => s !== service)
      : [...currentServices, service];
    onFilterChange('skills', newServices);
  };

  const renderMemberFilters = () => (
    <>
      <div>
        <label className="block text-sm font-medium text-foreground mb-2">
          Industry / Business Category
        </label>
        <Select
          options={industryOptions}
          value={filters?.industry || 'all'}
          onChange={(value) => onFilterChange('industry', value)}
          placeholder="Select industry"
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-foreground mb-3">
          Skills / Expertise
        </label>
        <div className="space-y-2 max-h-48 overflow-y-auto">
          {skillOptions?.map((skill) => (
            <Checkbox
              key={skill}
              label={skill}
              checked={(filters?.skills || [])?.includes(skill)}
              onChange={() => handleSkillToggle(skill)}
            />
          ))}
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium text-foreground mb-2">
          Location (City)
        </label>
        <Select
          options={locationOptions}
          value={filters?.location || 'all'}
          onChange={(value) => onFilterChange('location', value)}
          placeholder="Select location"
          searchable
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-foreground mb-2">
          Business Stage
        </label>
        <Select
          options={businessStageOptions}
          value={filters?.businessStage || 'all'}
          onChange={(value) => onFilterChange('businessStage', value)}
          placeholder="Select stage"
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-foreground mb-2">
          Turnover Range
        </label>
        <Select
          options={turnoverOptions}
          value={filters?.turnoverRange || 'all'}
          onChange={(value) => onFilterChange('turnoverRange', value)}
          placeholder="Select range"
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-foreground mb-2">
          Member Since (Year)
        </label>
        <Select
          options={memberSinceOptions}
          value={filters?.memberSince || 'all'}
          onChange={(value) => onFilterChange('memberSince', value)}
          placeholder="Select year"
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-foreground mb-3">
          Availability
        </label>
        <div className="space-y-2">
          {availabilityOptions?.map((option) => (
            <Checkbox
              key={option?.value}
              label={option?.label}
              checked={(filters?.availability || [])?.includes(option?.value)}
              onChange={() => handleAvailabilityToggle(option?.value)}
            />
          ))}
        </div>
      </div>
    </>
  );

  const renderBusinessFilters = () => (
    <>
      <div>
        <label className="block text-sm font-medium text-foreground mb-2">
          Business Category
        </label>
        <Select
          options={industryOptions}
          value={filters?.industry || 'all'}
          onChange={(value) => onFilterChange('industry', value)}
          placeholder="Select category"
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-foreground mb-3">
          Services Offered
        </label>
        <div className="space-y-2 max-h-48 overflow-y-auto">
          {skillOptions?.map((skill) => (
            <Checkbox
              key={skill}
              label={skill}
              checked={(filters?.skills || [])?.includes(skill)}
              onChange={() => handleServiceToggle(skill)}
            />
          ))}
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium text-foreground mb-2">
          Location
        </label>
        <Select
          options={locationOptions}
          value={filters?.location || 'all'}
          onChange={(value) => onFilterChange('location', value)}
          placeholder="Select location"
          searchable
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-foreground mb-2">
          Years of Service
        </label>
        <Select
          options={yearsInServiceOptions}
          value={filters?.yearsInService || 'all'}
          onChange={(value) => onFilterChange('yearsInService', value)}
          placeholder="Select years"
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-foreground mb-2">
          Turnover Range
        </label>
        <Select
          options={turnoverOptions}
          value={filters?.turnoverRange || 'all'}
          onChange={(value) => onFilterChange('turnoverRange', value)}
          placeholder="Select range"
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-foreground mb-2">
          Number of Employees
        </label>
        <Select
          options={employeeCountOptions}
          value={filters?.employeeCount || 'all'}
          onChange={(value) => onFilterChange('employeeCount', value)}
          placeholder="Select size"
        />
      </div>
    </>
  );

  return (
    <div className={`bg-background ${isMobile ? 'h-full overflow-y-auto' : ''}`}>
      <div className={`${isMobile ? 'p-6' : 'space-y-6'}`}>
        {isMobile && (
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-semibold text-foreground">Filters</h2>
            <button
              onClick={onClose}
              className="p-2 hover:bg-muted rounded-lg transition-smooth"
            >
              <Icon name="X" size={24} />
            </button>
          </div>
        )}

        <div className="space-y-6">
          {viewMode === 'members' ? renderMemberFilters() : renderBusinessFilters()}

          <div className="pt-4 border-t border-border">
            <div className="flex items-center justify-between mb-4">
              <span className="text-sm text-muted-foreground">
                {resultCount} results found
              </span>
            </div>
            <Button
              variant="outline"
              fullWidth
              iconName="RotateCcw"
              iconPosition="left"
              onClick={onClearFilters}
            >
              Clear All Filters
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default FilterPanel;