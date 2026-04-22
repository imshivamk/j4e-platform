import React from 'react';
import Icon from '../AppIcon';

export default function Checkbox({ id, checked, onChange, disabled, className = '' }) {
  const handleChange = (e) => {
    if (onChange && !disabled) {
      // Extract checked value and pass to parent
      onChange(e?.target?.checked);
    }
  };

  const handleClick = (e) => {
    if (!disabled) {
      e?.preventDefault();
      if (onChange) {
        onChange(!checked);
      }
    }
  };

  return (
    <div className="relative inline-block">
      <input
        type="checkbox"
        id={id}
        checked={checked || false}
        onChange={handleChange}
        disabled={disabled}
        className="sr-only"
      />
      <div
        onClick={handleClick}
        className={`
          h-5 w-5 rounded border-2 flex items-center justify-center transition-all cursor-pointer
          ${checked
            ? 'bg-primary border-primary text-primary-foreground'
            : 'bg-background border-gray-300 hover:border-primary'
          }
          ${disabled ? 'opacity-50 cursor-not-allowed' : ''}
          ${className}
        `}
      >
        {checked && (
          <Icon name="Check" size={14} className="text-white" />
        )}
      </div>
    </div>
  );
}
