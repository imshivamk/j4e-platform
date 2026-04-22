import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Header from '../../components/ui/Header';
import Icon from '../../components/AppIcon';
import Button from '../../components/ui/Button';
import FilterPanel from './components/FilterPanel';
import EventsGrid from './components/EventsGrid';
import StatsBar from './components/StatsBar';
import { eventService } from '../../services/eventService';
import { useAuth } from '../../context/AuthContext';

const EventsListing = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [isMobileFilterOpen, setIsMobileFilterOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [events, setEvents] = useState([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalEvents, setTotalEvents] = useState(0);
  const eventsPerPage = 9;
  const [stats, setStats] = useState({
    totalEvents: 0,
    totalAttendees: 0,
    cities: 0,
    virtualEvents: 0
  });
  const [error, setError] = useState('');
  const [showComingSoon, setShowComingSoon] = useState(false);
  const [filters, setFilters] = useState({
    search: '',
    date: 'all',
    category: 'all',
    location: 'all',
    price: 'all'
  });

  // Fetch events from Supabase
  useEffect(() => {
    loadEvents();
    loadStats();
  }, []);

  const loadEvents = async (page = 1) => {
    try {
      setIsLoading(true);
      setError('');
      
      // Add timeout protection
      const timeoutPromise = new Promise((_, reject) => 
        setTimeout(() => reject(new Error('Request timeout')), 15000)
      );
      
      const result = await Promise.race([
        eventService?.getPublishedEvents({ 
          upcoming: false,
          limit: eventsPerPage,
          offset: (page - 1) * eventsPerPage
        }),
        timeoutPromise
      ]);
      
      setEvents(result?.events || result || []);
      setTotalEvents(result?.total || 0);
      setTotalPages(Math.ceil((result?.total || 0) / eventsPerPage));
      setCurrentPage(page);
    } catch (err) {
      console.error('Error loading events:', err);
      setError(err?.message || 'Failed to load events');
    } finally {
      setIsLoading(false);
    }
  };

  const loadStats = async () => {
    try {
      const timeoutPromise = new Promise((_, reject) => 
        setTimeout(() => reject(new Error('Stats timeout')), 10000)
      );
      
      const statsData = await Promise.race([
        eventService?.getEventsStats(),
        timeoutPromise
      ]);
      
      setStats(statsData);
    } catch (err) {
      console.error('Error loading stats:', err);
      // Don't block page for stats failure
    }
  };

  const filterEvents = (events) => {
    return events?.filter((event) => {
      const matchesSearch = filters?.search === '' ||
        event?.title?.toLowerCase()?.includes(filters?.search?.toLowerCase()) ||
        event?.description?.toLowerCase()?.includes(filters?.search?.toLowerCase());

      const matchesCategory = filters?.category === 'all' || event?.category?.toLowerCase()?.replace(' ', '-') === filters?.category;

      const matchesLocation = filters?.location === 'all' ||
        (filters?.location === 'virtual' && (event?.eventType === 'online' || event?.eventType === 'hybrid')) ||
        event?.location?.toLowerCase()?.includes(filters?.location?.replace('-', ' '));

      const matchesPrice = filters?.price === 'all' ||
        (filters?.price === 'free' && !event?.isPaid) ||
        (filters?.price === 'paid' && event?.isPaid);

      const eventDate = new Date(event?.startDate);
      const today = new Date();
      const tomorrow = new Date(today);
      tomorrow?.setDate(tomorrow?.getDate() + 1);
      const weekEnd = new Date(today);
      weekEnd?.setDate(weekEnd?.getDate() + 7);
      const monthEnd = new Date(today);
      monthEnd?.setMonth(monthEnd?.getMonth() + 1);

      let matchesDate = true;
      if (filters?.date === 'today') {
        matchesDate = eventDate?.toDateString() === today?.toDateString();
      } else if (filters?.date === 'tomorrow') {
        matchesDate = eventDate?.toDateString() === tomorrow?.toDateString();
      } else if (filters?.date === 'this-week') {
        matchesDate = eventDate >= today && eventDate <= weekEnd;
      } else if (filters?.date === 'this-month') {
        matchesDate = eventDate >= today && eventDate <= monthEnd;
      }

      return matchesSearch && matchesCategory && matchesLocation && matchesPrice && matchesDate;
    });
  };

  const filteredEvents = filterEvents(events);

  const handleCreateEvent = () => {
    if (user) {
      navigate('/event-creation');
    } else {
      navigate('/authentication');
    }
  };

  const handleClearFilters = () => {
    setFilters({
      search: '',
      date: 'all',
      category: 'all',
      location: 'all',
      price: 'all'
    });
  };

  const handlePageChange = (page) => {
    if (page >= 1 && page <= totalPages) {
      loadEvents(page);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  return (
    <div className="min-h-screen bg-background">
      <Header />

      {error && (
        <div className="fixed top-20 right-4 z-50 bg-destructive text-destructive-foreground px-4 py-3 rounded-lg shadow-modal flex items-center gap-2">
          <Icon name="AlertCircle" size={20} />
          <span className="text-sm font-medium">{error}</span>
        </div>
      )}

      {showComingSoon && (
        <div className="fixed top-20 right-4 z-50 bg-primary text-primary-foreground px-4 py-3 rounded-lg shadow-modal flex items-center gap-2">
          <Icon name="Info" size={20} />
          <span className="text-sm font-medium">Create Event feature coming soon!</span>
        </div>
      )}

      <main className="container mx-auto px-4 py-8">
        <div className="mb-8">
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 mb-6">
            <div>
              <h1 className="text-3xl lg:text-4xl font-bold text-foreground mb-2">
                Discover Events
              </h1>
              <p className="text-muted-foreground">
                Connect, learn, and grow with networking events, workshops, and business meetups
              </p>
            </div>

            <div className="flex items-center gap-3">
              <Button
                variant="outline"
                onClick={() => setIsMobileFilterOpen(true)}
                className="lg:hidden"
                iconName="Filter"
                iconPosition="left"
                iconSize={18}>
                Filters
              </Button>

              {user && (
                <Button
                  variant="default"
                  onClick={handleCreateEvent}
                  iconName="Plus"
                  iconPosition="left"
                  iconSize={18}>
                  Create Event
                </Button>
              )}
            </div>
          </div>

          <StatsBar stats={stats} />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          <div className="lg:col-span-1">
            <FilterPanel
              filters={filters}
              onFilterChange={setFilters}
              onClearFilters={handleClearFilters}
              resultsCount={filteredEvents?.length}
              isMobileFilterOpen={isMobileFilterOpen}
              onCloseMobileFilter={() => setIsMobileFilterOpen(false)} />
          </div>

          <div className="lg:col-span-3">
            <EventsGrid events={filteredEvents} isLoading={isLoading} />

            {filteredEvents?.length > 0 && totalPages > 1 && (
              <div className="mt-8 flex justify-center">
                <div className="flex items-center gap-2">
                  <Button 
                    variant="outline" 
                    size="sm" 
                    disabled={currentPage === 1}
                    onClick={() => handlePageChange(currentPage - 1)}
                  >
                    <Icon name="ChevronLeft" size={16} />
                  </Button>
                  {[...Array(Math.min(5, totalPages))]?.map((_, idx) => {
                    let pageNum;
                    if (totalPages <= 5) {
                      pageNum = idx + 1;
                    } else if (currentPage <= 3) {
                      pageNum = idx + 1;
                    } else if (currentPage >= totalPages - 2) {
                      pageNum = totalPages - 4 + idx;
                    } else {
                      pageNum = currentPage - 2 + idx;
                    }
                    return (
                      <Button 
                        key={pageNum}
                        variant={currentPage === pageNum ? "default" : "outline"} 
                        size="sm"
                        onClick={() => handlePageChange(pageNum)}
                      >
                        {pageNum}
                      </Button>
                    );
                  })}
                  <Button 
                    variant="outline" 
                    size="sm"
                    disabled={currentPage === totalPages}
                    onClick={() => handlePageChange(currentPage + 1)}
                  >
                    <Icon name="ChevronRight" size={16} />
                  </Button>
                </div>
              </div>
            )}
          </div>
        </div>
      </main>

      {isMobileFilterOpen && (
        <div
          className="fixed inset-0 bg-foreground/20 backdrop-blur-sm z-40 lg:hidden"
          onClick={() => setIsMobileFilterOpen(false)} />
      )}
    </div>
  );
};

export default EventsListing;