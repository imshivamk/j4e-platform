import React from 'react';
import Icon from '../../../components/AppIcon';
import Button from '../../../components/ui/Button';

const ResetSuccess = ({ email, onBackToLogin }) => {
  return (
    <div className="space-y-6 text-center">
      <div className="w-20 h-20 bg-success/10 rounded-full flex items-center justify-center mx-auto">
        <Icon name="CheckCircle2" size={40} color="var(--color-success)" />
      </div>

      <div className="space-y-2">
        <h3 className="text-xl font-semibold text-foreground">Check Your Email</h3>
        <p className="text-sm text-muted-foreground max-w-md mx-auto">
          We've sent password reset instructions to
          <br />
          <span className="font-medium text-foreground">{email}</span>
        </p>
      </div>

      <div className="bg-muted/50 rounded-lg p-6 space-y-4">
        <div className="flex items-start gap-3 text-left">
          <div className="w-8 h-8 bg-primary/10 rounded-full flex items-center justify-center flex-shrink-0">
            <Icon name="Mail" size={18} color="var(--color-primary)" />
          </div>
          <div className="flex-1">
            <p className="text-sm font-medium text-foreground mb-1">Check your inbox</p>
            <p className="text-xs text-muted-foreground">
              Look for an email from J4E Platform with reset instructions
            </p>
          </div>
        </div>

        <div className="flex items-start gap-3 text-left">
          <div className="w-8 h-8 bg-primary/10 rounded-full flex items-center justify-center flex-shrink-0">
            <Icon name="Clock" size={18} color="var(--color-primary)" />
          </div>
          <div className="flex-1">
            <p className="text-sm font-medium text-foreground mb-1">Link expires in 1 hour</p>
            <p className="text-xs text-muted-foreground">
              Use the reset link within 60 minutes for security
            </p>
          </div>
        </div>

        <div className="flex items-start gap-3 text-left">
          <div className="w-8 h-8 bg-primary/10 rounded-full flex items-center justify-center flex-shrink-0">
            <Icon name="Shield" size={18} color="var(--color-primary)" />
          </div>
          <div className="flex-1">
            <p className="text-sm font-medium text-foreground mb-1">Secure process</p>
            <p className="text-xs text-muted-foreground">
              Your account security is our top priority
            </p>
          </div>
        </div>
      </div>

      <Button
        variant="default"
        fullWidth
        onClick={onBackToLogin}
      >
        Back to Login
      </Button>

      <div className="pt-4 border-t border-border">
        <p className="text-sm text-muted-foreground mb-3">Didn't receive the email?</p>
        <div className="flex flex-col sm:flex-row gap-2 justify-center">
          <Button variant="outline" size="sm">
            Check spam folder
          </Button>
          <Button variant="outline" size="sm">
            Resend email
          </Button>
        </div>
      </div>
    </div>
  );
};

export default ResetSuccess;