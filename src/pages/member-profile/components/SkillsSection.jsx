import React from 'react';
import Icon from '../../../components/AppIcon';

const SkillsSection = ({ skills }) => {
  return (
    <div className="bg-card rounded-lg shadow-card p-6">
      <div className="flex items-center gap-2 mb-4">
        <Icon name="Award" size={20} className="text-primary" />
        <h2 className="text-lg font-semibold text-foreground">Skills & Expertise</h2>
      </div>
      <div className="flex flex-wrap gap-2">
        {skills?.map((skill, index) => (
          <div
            key={index}
            className="px-3 py-1.5 bg-primary/10 text-primary rounded-full text-sm font-medium"
          >
            {skill}
          </div>
        ))}
      </div>
    </div>
  );
};

export default SkillsSection;