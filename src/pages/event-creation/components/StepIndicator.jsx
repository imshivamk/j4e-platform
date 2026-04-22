import React from 'react';
import Icon from '../../../components/AppIcon';

const StepIndicator = ({ currentStep }) => {
  const steps = [
    { number: 1, title: 'Basic Details', icon: 'Calendar' },
    { number: 2, title: 'Event Information', icon: 'FileText' },
    { number: 3, title: 'Review & Publish', icon: 'CheckCircle' }
  ];

  return (
    <div className="mb-8">
      <div className="flex items-center justify-between relative">
        {/* Progress Line */}
        <div className="absolute top-6 left-0 right-0 h-0.5 bg-border -z-10">
          <div
            className="h-full bg-primary transition-all duration-300"
            style={{ width: `${((currentStep - 1) / (steps?.length - 1)) * 100}%` }}
          />
        </div>

        {steps?.map((step, index) => (
          <div key={step?.number} className="flex flex-col items-center flex-1">
            <div
              className={`
                w-12 h-12 rounded-full flex items-center justify-center
                transition-all duration-300 mb-2 bg-background border-2
                ${currentStep >= step?.number
                  ? 'border-primary bg-primary text-primary-foreground'
                  : 'border-border text-muted-foreground'
                }
              `}>
              {currentStep > step?.number ? (
                <Icon name="Check" size={20} />
              ) : (
                <Icon name={step?.icon} size={20} />
              )}
            </div>
            <div className="text-center">
              <p
                className={`
                  text-sm font-medium
                  ${currentStep >= step?.number
                    ? 'text-foreground'
                    : 'text-muted-foreground'
                  }
                `}>
                {step?.title}
              </p>
              <p className="text-xs text-muted-foreground mt-0.5">
                Step {step?.number}
              </p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default StepIndicator;
