import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import Header from '../../components/ui/Header';
import LoginForm from './components/LoginForm';
import RegisterForm from './components/RegisterForm';
import ForgotPassword from './components/ForgotPassword';
import OTPVerification from './components/OTPVerification';

const Authentication = () => {
  const [activeTab, setActiveTab] = useState('login');
  const [showForgotPassword, setShowForgotPassword] = useState(false);
  const [showOTPVerification, setShowOTPVerification] = useState(false);
  const [registrationEmail, setRegistrationEmail] = useState('');
  const { user } = useAuth();
  const navigate = useNavigate();

  // Redirect if already logged in
  useEffect(() => {
    if (user) {
      navigate('/dashboard', { replace: true });
    }
  }, [user, navigate]);

  const handleTabChange = (tab) => {
    setActiveTab(tab);
    setShowForgotPassword(false);
    setShowOTPVerification(false);
  };

  const handleForgotPassword = () => {
    setShowForgotPassword(true);
  };

  const handleBackToLogin = () => {
    setShowForgotPassword(false);
    setShowOTPVerification(false);
    setActiveTab('login');
  };

  const handleRegistrationSuccess = (email) => {
    setRegistrationEmail(email);
    setShowOTPVerification(true);
  };

  // Add this block - Handler for password reset email sent
  const handleResetSent = () => {
    setShowForgotPassword(false);
    setActiveTab('login');
  };

  // Don't render if user is logged in (will redirect)
  if (user) {
    return null;
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />
      <div className="flex items-center justify-center px-4 py-12">
        <div className="w-full max-w-md">
          <div className="bg-white rounded-lg shadow-lg p-8">
            <div className="text-center mb-8">
              <h1 className="text-3xl font-bold text-gray-900">
                {showForgotPassword
                  ? 'Reset Password'
                  : showOTPVerification
                  ? 'Verify Your Email'
                  : activeTab === 'login' ?'Welcome Back' :'Create Account'}
              </h1>
              <p className="mt-2 text-sm text-gray-600">
                {showForgotPassword
                  ? 'Enter your email to reset your password'
                  : showOTPVerification
                  ? 'We sent a verification code to your email'
                  : activeTab === 'login' ?'Sign in to your account' :'Join our community today'}
              </p>
            </div>

            {!showForgotPassword && !showOTPVerification && (
              <div className="flex border-b border-gray-200 mb-6">
                <button
                  onClick={() => handleTabChange('login')}
                  className={`flex-1 py-3 text-sm font-medium ${
                    activeTab === 'login' ?'text-blue-600 border-b-2 border-blue-600' :'text-gray-500 hover:text-gray-700'
                  }`}
                >
                  Sign In
                </button>
                <button
                  onClick={() => handleTabChange('register')}
                  className={`flex-1 py-3 text-sm font-medium ${
                    activeTab === 'register' ?'text-blue-600 border-b-2 border-blue-600' :'text-gray-500 hover:text-gray-700'
                  }`}
                >
                  Sign Up
                </button>
              </div>
            )}

            {showOTPVerification ? (
              <OTPVerification
                email={registrationEmail}
                onBack={handleBackToLogin}
              />
            ) : showForgotPassword ? (
              <ForgotPassword onBack={handleBackToLogin} onResetSent={handleResetSent} />
            ) : activeTab === 'login' ? (
              <LoginForm onForgotPassword={handleForgotPassword} />
            ) : (
              <RegisterForm 
                onSuccess={handleRegistrationSuccess}
                onSwitchToLogin={() => handleTabChange('login')}
                onVerifyEmail={handleRegistrationSuccess}
              />
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Authentication;