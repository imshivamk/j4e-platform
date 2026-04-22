import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import Header from '../../components/ui/Header';
import Icon from '../../components/AppIcon';
import Button from '../../components/ui/Button';
import StepIndicator from './components/StepIndicator';
import BasicDetailsStep from './components/BasicDetailsStep';
import EventInformationStep from './components/EventInformationStep';
import ReviewPublishStep from './components/ReviewPublishStep';
import SuccessModal from './components/SuccessModal';
import { eventService } from '../../services/eventService';
import { storageService } from '../../services/storageService';
import { supabase } from '../../lib/supabase';

const EventCreation = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [currentStep, setCurrentStep] = useState(1);
  const [isLoading, setIsLoading] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);
  const [createdEvent, setCreatedEvent] = useState(null);
  const [errors, setErrors] = useState({});
  const [touched, setTouched] = useState({});
  const errorRefs = useRef({});

  const [formData, setFormData] = useState({
    title: '',
    description: '',
    eventType: '',
    category: '',
    startDate: '',
    startTime: '',
    endDate: '',
    endTime: '',
    timezone: Intl.DateTimeFormat()?.resolvedOptions()?.timeZone,
    location: '',
    venueName: '',
    city: '',
    state: '',
    country: '',
    address: '',
    onlineLink: '',
    maxAttendees: '',
    registrationDeadline: '',
    tags: [],
    speakers: [],
    agenda: [],
    bannerImage: null,
    bannerPreview: null,
    policies: '',
    refundPolicy: '',
    publishImmediately: false
  });

  // Load draft on mount
  useEffect(() => {
    const draft = eventService?.loadDraft();
    if (draft) {
      setFormData(draft);
    }
  }, []);

  // Auto-save draft every 30 seconds
  useEffect(() => {
    const interval = setInterval(() => {
      if (formData?.title) {
        eventService?.saveDraft(formData);
      }
    }, 30000);

    return () => clearInterval(interval);
  }, [formData]);

  const validateStep = (step) => {
    const newErrors = {};

    if (step === 1) {
      if (!formData?.title?.trim()) newErrors.title = 'Event title is required';
      if (formData?.title?.length > 100) newErrors.title = 'Title must be less than 100 characters';
      if (!formData?.startDate) newErrors.startDate = 'Start date is required';
      if (!formData?.endDate) newErrors.endDate = 'End date is required';
      if (!formData?.startTime) newErrors.startTime = 'Start time is required';
      if (!formData?.endTime) newErrors.endTime = 'End time is required';

      const startDateTime = new Date(`${formData?.startDate}T${formData?.startTime}`);
      const endDateTime = new Date(`${formData?.endDate}T${formData?.endTime}`);
      const now = new Date();

      if (startDateTime < now) {
        newErrors.startDate = 'Event cannot start in the past';
      }
      if (endDateTime <= startDateTime) {
        newErrors.endDate = 'End date must be after start date';
      }

      if (formData?.eventType === 'offline' || formData?.eventType === 'hybrid') {
        if (!formData?.location?.trim()) newErrors.location = 'Location is required for offline events';
        if (!formData?.city?.trim()) newErrors.city = 'City is required';
      }

      if (formData?.eventType === 'online' || formData?.eventType === 'hybrid') {
        if (!formData?.onlineLink?.trim()) {
          newErrors.onlineLink = 'Online link is required for virtual events';
        } else if (!isValidUrl(formData?.onlineLink)) {
          newErrors.onlineLink = 'Please enter a valid URL';
        }
      }
    }

    if (step === 2) {
      if (!formData?.description?.trim()) newErrors.description = 'Description is required';
      if (formData?.description?.length < 50) {
        newErrors.description = 'Description must be at least 50 characters';
      }
      if (formData?.maxAttendees && formData?.maxAttendees < 1) {
        newErrors.maxAttendees = 'Maximum attendees must be at least 1';
      }
    }

    setErrors(newErrors);
    return Object.keys(newErrors)?.length === 0;
  };

  const isValidUrl = (string) => {
    try {
      new URL(string);
      return true;
    } catch (_) {
      return false;
    }
  };

  const handleNext = () => {
    if (validateStep(currentStep)) {
      setCurrentStep(currentStep + 1);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else {
      // Mark all fields in current step as touched to show all errors
      const stepFields = getStepFields(currentStep);
      const newTouched = { ...touched, step: currentStep };
      stepFields?.forEach(field => {
        newTouched[field] = true;
      });
      setTouched(newTouched);

      // Find first error field and scroll to it
      setTimeout(() => {
        const firstErrorField = stepFields?.find(field => errors?.[field]);
        if (firstErrorField && errorRefs?.current?.[firstErrorField]) {
          errorRefs?.current?.[firstErrorField]?.scrollIntoView({ 
            behavior: 'smooth', 
            block: 'center' 
          });
          errorRefs?.current?.[firstErrorField]?.focus();
        }
      }, 100);
    }
  };

  const getStepFields = (step) => {
    if (step === 1) {
      return ['title', 'startDate', 'startTime', 'endDate', 'endTime', 'location', 'city', 'onlineLink'];
    }
    if (step === 2) {
      return ['description', 'maxAttendees'];
    }
    return [];
  };

  const setErrorRef = (field, ref) => {
    if (ref) {
      errorRefs.current[field] = ref;
    }
  };

  const handleBack = () => {
    setCurrentStep(currentStep - 1);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleFieldChange = (field, value) => {
    setFormData({ ...formData, [field]: value });
    setTouched({ ...touched, [field]: true });

    // Clear error for this field
    if (errors?.[field]) {
      setErrors({ ...errors, [field]: '' });
    }
  };

  const handleBannerUpload = async (file) => {
    if (!file) return;

    try {
      setIsLoading(true);
      const { data: { user } } = await supabase?.auth?.getUser();
      
      const result = await storageService?.uploadEventBanner(file, user?.id);
      
      if (result?.error) {
        throw result?.error;
      }

      setFormData({
        ...formData,
        bannerImage: result?.url,
        bannerPreview: URL.createObjectURL(file)
      });
    } catch (error) {
      console.error('Error uploading banner:', error);
      setErrors({ ...errors, bannerImage: 'Failed to upload image. Please try again.' });
    } finally {
      setIsLoading(false);
    }
  };

  const handlePublish = async () => {
    if (!validateStep(2)) return;

    try {
      setIsLoading(true);

      const startDateTime = new Date(`${formData?.startDate}T${formData?.startTime}`);
      const endDateTime = new Date(`${formData?.endDate}T${formData?.endTime}`);

      const eventData = {
        title: formData?.title?.trim(),
        eventType: formData?.eventType,
        startDate: startDateTime?.toISOString(),
        endDate: endDateTime?.toISOString(),
        timezone: formData?.timezone,
        category: formData?.category,
        description: formData?.description?.trim(),
        location: formData?.location?.trim() || null,
        city: formData?.city?.trim() || null,
        state: formData?.state?.trim() || null,
        country: formData?.country?.trim() || null,
        address: formData?.address?.trim() || null,
        venueName: formData?.venueName?.trim() || null,
        onlineLink: formData?.onlineLink?.trim() || null,
        bannerImageUrl: formData?.bannerImage || null,
        maxAttendees: formData?.maxAttendees ? parseInt(formData?.maxAttendees) : null,
        registrationDeadline: formData?.registrationDeadline || null,
        agenda: formData?.agenda,
        speakers: formData?.speakers,
        tags: formData?.tags,
        policies: formData?.policies?.trim() || null,
        refundPolicy: formData?.refundPolicy?.trim() || null,
        publishImmediately: formData?.publishImmediately || false
      };

      const createdEvent = await eventService?.createEvent(eventData);
      setCreatedEvent(createdEvent);
      eventService?.clearDraft();
      setShowSuccess(true);
    } catch (error) {
      console.error('Error creating event:', error);
      setErrors({ submit: error?.message || 'Failed to create event. Please try again.' });
    } finally {
      setIsLoading(false);
    }
  };

  const handleSuccessClose = () => {
    setShowSuccess(false);
    navigate('/events');
  };

  if (!user) {
    navigate('/authentication');
    return null;
  }

  return (
    <div className="min-h-screen bg-background">
      <Header />

      <main className="container mx-auto px-4 py-8 max-w-4xl">
        <div className="mb-8">
          <button
            onClick={() => navigate('/events')}
            className="flex items-center gap-2 text-muted-foreground hover:text-foreground transition-colors mb-4">
            <Icon name="ChevronLeft" size={20} />
            <span>Back to Events</span>
          </button>

          <h1 className="text-3xl font-bold text-foreground mb-2">
            Create New Event
          </h1>
          <p className="text-muted-foreground">
            Fill in the details below to publish your networking event
          </p>
        </div>

        <StepIndicator currentStep={currentStep} />

        <div className="bg-card rounded-lg border border-border shadow-sm p-6 md:p-8">
          {currentStep === 1 && (
            <BasicDetailsStep
              formData={formData}
              errors={errors}
              touched={touched}
              onChange={handleFieldChange}
              setErrorRef={setErrorRef}
            />
          )}

          {currentStep === 2 && (
            <EventInformationStep
              formData={formData}
              errors={errors}
              touched={touched}
              onChange={handleFieldChange}
              onBannerUpload={handleBannerUpload}
              isUploading={isLoading}
              setErrorRef={setErrorRef}
            />
          )}

          {currentStep === 3 && (
            <ReviewPublishStep
              formData={formData}
              onChange={handleFieldChange}
              onEdit={(step) => setCurrentStep(step)}
              onSuccess={handleSuccessClose}
              user={user}
            />
          )}

          {errors?.submit && (
            <div className="mt-6 p-4 bg-destructive/10 border border-destructive/20 rounded-lg flex items-start gap-3">
              <Icon name="AlertCircle" className="text-destructive flex-shrink-0 mt-0.5" size={20} />
              <div className="flex-1">
                <p className="text-sm font-medium text-destructive">{errors?.submit}</p>
              </div>
            </div>
          )}

          <div className="flex items-center justify-between mt-8 pt-6 border-t border-border">
            <Button
              variant="outline"
              onClick={handleBack}
              disabled={currentStep === 1 || isLoading}
              iconName="ChevronLeft"
              iconPosition="left">
              Previous
            </Button>

            {currentStep < 3 ? (
              <Button
                onClick={handleNext}
                disabled={isLoading}
                iconName="ChevronRight"
                iconPosition="right">
                Next Step
              </Button>
            ) : (
              <Button
                onClick={handlePublish}
                disabled={isLoading}
                iconName={isLoading ? 'Loader2' : formData?.publishImmediately ? 'CheckCircle2' : 'Check'}
                iconPosition="left"
                className={isLoading ? 'animate-spin' : ''}>
                {isLoading ? 'Publishing...' : formData?.publishImmediately ? 'Publish Event ✓' : 'Publish Event'}
              </Button>
            )}
          </div>
        </div>
      </main>

      {showSuccess && createdEvent && (
        <SuccessModal
          event={createdEvent}
          onClose={handleSuccessClose}
        />
      )}
    </div>
  );
};

export default EventCreation;