import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import Header from '../../components/ui/Header';
import Icon from '../../components/AppIcon';
import Button from '../../components/ui/Button';
import EventHeader from './components/EventHeader';
import EventOverview from './components/EventOverview';
import EventDescription from './components/EventDescription';
import SpeakersSection from './components/SpeakersSection';
import HostSection from './components/HostSection';
import AttendeesSection from './components/AttendeesSection';
import DiscussionSection from './components/DiscussionSection';
import EventPolicies from './components/EventPolicies';
import RelatedEvents from './components/RelatedEvents';
import RSVPModal from './components/RSVPModal';
import { rsvpService } from '../../services/rsvpService';
import { eventService } from '../../services/eventService';
import { useAuth } from '../../context/AuthContext';
import { Edit, AlertCircle } from 'lucide-react';
import EventManagementModal from './components/EventManagementModal';
import ModificationHistory from './components/ModificationHistory';
import { cancelEvent, rescheduleEvent, getEventModificationHistory } from '../../services/eventService';

const EventDetails = () => {
  const navigate = useNavigate();
  const { id } = useParams();
  const { user } = useAuth();
  const [eventData, setEventData] = useState(null);
  const [relatedEvents, setRelatedEvents] = useState([]);
  const [isRSVPed, setIsRSVPed] = useState(false);
  const [isSaved, setIsSaved] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const [showSuccessMessage, setShowSuccessMessage] = useState(false);
  const [successMessageText, setSuccessMessageText] = useState('');
  const [isHost, setIsHost] = useState(false);
  const [showManagementModal, setShowManagementModal] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [modificationHistory, setModificationHistory] = useState([]);
  const [isLoadingHistory, setIsLoadingHistory] = useState(false);
  const [actionSuccess, setActionSuccess] = useState(null);
  const [showRSVPModal, setShowRSVPModal] = useState(false);

  // Fetch event details
  useEffect(() => {
    if (id && id !== 'undefined' && id !== 'null') {
      loadEventDetails();
      loadRelatedEvents();
    } else {
      setError('Invalid event ID');
      setIsLoading(false);
    }
  }, [id]);

  // Check registration status
  useEffect(() => {
    if (id && user) {
      checkRegistrationStatus();
    }
  }, [id, user]);

  // Check if current user is the event host
  useEffect(() => {
    if (eventData && user) {
      setIsHost(eventData?.hostId === user?.id || eventData?.host?.id === user?.id);
    }
  }, [eventData, user]);

  // Load modification history for hosts
  useEffect(() => {
    const loadModificationHistory = async () => {
      if (!eventData?.id || !isHost) return;

      try {
        setIsLoadingHistory(true);
        const history = await getEventModificationHistory(eventData?.id);
        setModificationHistory(history);
      } catch (error) {
        console.error('Error loading modification history:', error);
      } finally {
        setIsLoadingHistory(false);
      }
    };

    loadModificationHistory();
  }, [eventData?.id, isHost]);

  // Check RSVP status
  useEffect(() => {
    const checkRSVPStatus = async () => {
      if (user && id) {
        try {
          const rsvp = await rsvpService?.checkRSVP(id);
          setIsRSVPed(!!rsvp && rsvp?.status !== 'cancelled');
        } catch (err) {
          console.error('Error checking RSVP status:', err);
        }
      }
    };
    checkRSVPStatus();
  }, [user, id]);

  const loadEventDetails = async () => {
    try {
      setIsLoading(true);
      setError('');
      const data = await eventService?.getEventById(id);
      
      if (!data) {
        setError('Event not found');
        return;
      }
      
      setEventData(data);
    } catch (err) {
      console.error('Error loading event details:', err);
      setError(err?.message || 'Failed to load event details');
    } finally {
      setIsLoading(false);
    }
  };

  const loadRelatedEvents = async () => {
    try {
      const events = await eventService?.getAllEvents();
      // Filter out current event and get 3 random related events
      const filtered = events?.filter(e => e?.id !== id)?.slice(0, 3);
      setRelatedEvents(filtered);
    } catch (err) {
      console.error('Error loading related events:', err);
    }
  };

  const checkRegistrationStatus = async () => {
    try {
      const rsvp = await rsvpService?.checkRSVP(id);
      setIsRSVPed(!!rsvp && rsvp?.status !== 'cancelled');
    } catch (err) {
      console.error('Error checking registration:', err);
    }
  };

  const handleRSVP = async () => {
    if (!user) {
      setSuccessMessageText('Please log in to RSVP for this event');
      setShowSuccessMessage(true);
      setTimeout(() => {
        setShowSuccessMessage(false);
        navigate('/authentication');
      }, 2000);
      return;
    }

    if (isRSVPed) {
      // Cancel RSVP
      try {
        await rsvpService?.cancelRSVP(id);
        setIsRSVPed(false);
        setSuccessMessageText('RSVP cancelled');
        setShowSuccessMessage(true);
        setTimeout(() => setShowSuccessMessage(false), 3000);
        await loadEventDetails();
      } catch (err) {
        console.error('Error cancelling RSVP:', err);
        setError(err?.message || 'Failed to cancel RSVP');
        setTimeout(() => setError(''), 3000);
      }
    } else {
      // Open RSVP modal
      setShowRSVPModal(true);
    }
  };

  const handleRSVPSuccess = async () => {
    setIsRSVPed(true);
    setSuccessMessageText('Successfully registered for event!');
    setShowSuccessMessage(true);
    setTimeout(() => setShowSuccessMessage(false), 3000);
    await loadEventDetails();
  };

  const handleSave = () => {
    setIsSaved(!isSaved);
    setSuccessMessageText(isSaved ? 'Event removed from saved' : 'Event saved successfully!');
    setShowSuccessMessage(true);
    setTimeout(() => setShowSuccessMessage(false), 3000);
  };

  const handleShare = () => {
    if (navigator?.share) {
      navigator?.share({
        title: eventData?.title,
        text: eventData?.description,
        url: window?.location?.href
      });
    } else {
      navigator?.clipboard?.writeText(window?.location?.href);
      setSuccessMessageText('Event link copied to clipboard!');
      setShowSuccessMessage(true);
      setTimeout(() => setShowSuccessMessage(false), 3000);
    }
  };

  const handleCancelEvent = async (cancellationReason) => {
    try {
      setIsProcessing(true);
      const result = await cancelEvent(eventData?.id, cancellationReason);
      
      setActionSuccess({
        type: 'cancel',
        message: `Event cancelled successfully. ${result?.notificationsQueued} attendee(s) will be notified.`
      });

      // Reload event data and history
      setTimeout(() => {
        window.location?.reload();
      }, 2000);
    } catch (error) {
      alert(`Failed to cancel event: ${error?.message}`);
    } finally {
      setIsProcessing(false);
      setShowManagementModal(false);
    }
  };

  const handleRescheduleEvent = async (rescheduleData) => {
    try {
      setIsProcessing(true);
      const result = await rescheduleEvent(eventData?.id, rescheduleData);
      
      setActionSuccess({
        type: 'reschedule',
        message: `Event rescheduled successfully. ${result?.notificationsQueued} attendee(s) will be notified.`
      });

      // Reload event data and history
      setTimeout(() => {
        window.location?.reload();
      }, 2000);
    } catch (error) {
      alert(`Failed to reschedule event: ${error?.message}`);
    } finally {
      setIsProcessing(false);
      setShowManagementModal(false);
    }
  };

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Header />
        <div className="flex items-center justify-center h-96">
          <div className="text-center">
            <Icon name="Loader2" size={48} className="animate-spin text-primary mx-auto mb-4" />
            <p className="text-muted-foreground">Loading event details...</p>
          </div>
        </div>
      </div>
    );
  }

  if (error || !eventData) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Header />
        <div className="flex items-center justify-center h-96">
          <div className="text-center">
            <Icon name="AlertCircle" size={48} className="text-destructive mx-auto mb-4" />
            <p className="text-foreground font-medium mb-2">Event not found</p>
            <p className="text-muted-foreground mb-4">{error || 'The event you\'re looking for doesn\'t exist'}</p>
            <Button onClick={() => navigate('/events')} variant="default">
              Back to Events
            </Button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <div className="container mx-auto px-4 py-8 max-w-7xl">
        {/* Success Message */}
        {actionSuccess && (
          <div className={`mb-6 p-4 rounded-lg border ${
            actionSuccess?.type === 'cancel' ?'bg-red-50 border-red-200' :'bg-green-50 border-green-200'
          }`}>
            <div className="flex items-start gap-3">
              <AlertCircle className={`w-5 h-5 flex-shrink-0 mt-0.5 ${
                actionSuccess?.type === 'cancel' ? 'text-red-600' : 'text-green-600'
              }`} />
              <p className={`text-sm font-medium ${
                actionSuccess?.type === 'cancel' ? 'text-red-800' : 'text-green-800'
              }`}>
                {actionSuccess?.message}
              </p>
            </div>
          </div>
        )}

        {/* Event Status Badge */}
        {eventData?.status !== 'active' && (
          <div className={`mb-6 p-4 rounded-lg border ${
            eventData?.status === 'cancelled' ?'bg-red-50 border-red-200' 
              : eventData?.status === 'rescheduled' ?'bg-blue-50 border-blue-200' :'bg-yellow-50 border-yellow-200'
          }`}>
            <p className={`font-semibold ${
              eventData?.status === 'cancelled' ?'text-red-800' 
                : eventData?.status === 'rescheduled' ?'text-blue-800' :'text-yellow-800'
            }`}>
              {eventData?.status === 'cancelled' && '⚠️ This event has been cancelled'}
              {eventData?.status === 'rescheduled' && '📅 This event has been rescheduled'}
              {eventData?.status === 'postponed' && '⏸️ This event has been postponed'}
            </p>
            {(eventData?.cancellation_reason || eventData?.reschedule_reason) && (
              <p className="text-sm mt-1 text-gray-700">
                Reason: {eventData?.cancellation_reason || eventData?.reschedule_reason}
              </p>
            )}
          </div>
        )}

        <button
          onClick={() => navigate(-1)}
          className="flex items-center gap-2 text-muted-foreground hover:text-foreground transition-smooth mb-6">
          <Icon name="ArrowLeft" size={20} />
          <span className="text-sm font-medium">Back to Events</span>
        </button>

        <EventHeader
          event={eventData}
          isRSVPed={isRSVPed}
          isSaved={isSaved}
          onRSVP={handleRSVP}
          onSave={handleSave}
          onShare={handleShare} />

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-6">
            <EventOverview event={eventData} isRSVPed={isRSVPed} />
            <EventDescription
              description={eventData?.description}
              keyTakeaways={eventData?.keyTakeaways || []}
              agenda={eventData?.agenda || []} />
            
            {eventData?.speakers && eventData?.speakers?.length > 0 && (
              <SpeakersSection speakers={eventData?.speakers} />
            )}
            <DiscussionSection eventId={eventData?.id} />
            {eventData?.policiesArray && eventData?.policiesArray?.length > 0 && (
              <EventPolicies policies={eventData?.policiesArray} />
            )}

            {/* Host Management Section */}
            {isHost && eventData?.status === 'active' && (
              <div className="bg-white rounded-xl shadow-sm p-6">
                <h2 className="text-xl font-bold text-gray-900 mb-4">
                  Event Management
                </h2>
                <p className="text-gray-600 mb-4">
                  Manage your event status and notify all registered attendees
                </p>
                <Button
                  onClick={() => setShowManagementModal(true)}
                  className="bg-blue-600 hover:bg-blue-700"
                  disabled={isProcessing}
                >
                  <Edit className="w-4 h-4 mr-2" />
                  Cancel or Reschedule Event
                </Button>
              </div>
            )}

            {/* Modification History for Hosts */}
            {isHost && modificationHistory?.length > 0 && (
              <ModificationHistory
                modifications={modificationHistory}
                isLoading={isLoadingHistory}
              />
            )}
          </div>

          <div className="space-y-6">
            <HostSection host={eventData?.host} />
            <AttendeesSection
              attendees={eventData?.rsvps || []}
              totalCount={eventData?.currentAttendees || 0}
              eventId={eventData?.id}
              isHost={isHost}
            />
          </div>
        </div>

        {relatedEvents?.length > 0 && (
          <RelatedEvents events={relatedEvents} />
        )}
      </div>

      {/* RSVP Modal */}
      {showRSVPModal && (
        <RSVPModal
          event={eventData}
          onClose={() => setShowRSVPModal(false)}
          onSuccess={handleRSVPSuccess}
        />
      )}

      {/* Event Management Modal */}
      <EventManagementModal
        isOpen={showManagementModal}
        onClose={() => setShowManagementModal(false)}
        event={eventData}
        onCancel={handleCancelEvent}
        onReschedule={handleRescheduleEvent}
        isProcessing={isProcessing}
      />
    </div>
  );
};

export default EventDetails;