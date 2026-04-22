import React, { useState } from 'react';
import Icon from '../../../components/AppIcon';

const EventPolicies = ({ policies }) => {
  const [expandedSections, setExpandedSections] = useState([]);

  const toggleSection = (policyId) => {
    setExpandedSections(prev =>
      prev?.includes(policyId)
        ? prev?.filter(id => id !== policyId)
        : [...prev, policyId]
    );
  };

  const getPolicyIcon = (title) => {
    const icons = {
      'Refund Policy': 'DollarSign',
      'Safety Guidelines': 'Shield',
      'Event Rules': 'FileText',
      'Terms & Conditions': 'ScrollText',
      'Cancellation Policy': 'XCircle',
      'Code of Conduct': 'Users'
    };
    return icons?.[title] || 'Info';
  };

  // Ensure policies is always an array
  const policiesArray = Array.isArray(policies) ? policies : [];

  // If no policies provided, show default message
  if (policiesArray?.length === 0) {
    return (
      <div className="bg-card rounded-lg shadow-card p-6">
        <div className="flex items-center gap-2 mb-4">
          <Icon name="AlertCircle" size={20} className="text-primary" />
          <h2 className="text-lg font-semibold text-foreground">Event Policies</h2>
        </div>
        <p className="text-sm text-muted-foreground">No specific policies have been set for this event.</p>
      </div>
    );
  }

  return (
    <div className="bg-card rounded-lg shadow-card p-6">
      <div className="flex items-center gap-2 mb-4">
        <Icon name="AlertCircle" size={20} className="text-primary" />
        <h2 className="text-lg font-semibold text-foreground">Event Policies</h2>
      </div>

      <div className="space-y-3">
        {policiesArray?.map((policy) => {
          const isExpanded = expandedSections?.includes(policy?.id);
          return (
            <div
              key={policy?.id}
              className="border border-border rounded-lg overflow-hidden"
            >
              <button
                onClick={() => toggleSection(policy?.id)}
                className="w-full flex items-center justify-between p-4 bg-muted/30 hover:bg-muted/50 transition-smooth text-left"
              >
                <div className="flex items-center gap-3">
                  <Icon
                    name={getPolicyIcon(policy?.title)}
                    size={18}
                    className="text-primary"
                  />
                  <span className="text-sm font-semibold text-foreground">
                    {policy?.title}
                  </span>
                </div>
                <Icon
                  name="ChevronDown"
                  size={18}
                  className={`text-muted-foreground transition-transform ${isExpanded ? 'rotate-180' : ''}`}
                />
              </button>
              {isExpanded && (
                <div className="p-4 bg-background border-t border-border">
                  <p className="text-sm text-foreground leading-relaxed">
                    {policy?.content}
                  </p>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default EventPolicies;