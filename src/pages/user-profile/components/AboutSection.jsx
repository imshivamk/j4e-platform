import React from 'react';
import { MapPin, Briefcase, Building2, Phone, Globe, Linkedin, Twitter, Facebook, TrendingUp } from 'lucide-react';
import { useAuth } from '../../../context/AuthContext';

const AboutSection = ({ member, isOwnProfile = false }) => {
  const { user } = useAuth();
  const isLoggedIn = !!user;

  // Privacy check helper
  const canViewField = (privacySetting) => {
    if (isOwnProfile) return true; // Owner can always see their own data
    if (privacySetting === 'public') return true;
    if (privacySetting === 'members' && isLoggedIn) return true;
    if (privacySetting === 'private') return false;
    return true; // Default to visible if no privacy setting
  };

  const privacy = member?.privacy || {};

  return (
    <div className="space-y-6">
      {/* About Bio */}
      {canViewField(privacy?.bio) && member?.about && (
        <div>
          <h3 className="text-lg font-semibold text-gray-900 mb-3">About</h3>
          <p className="text-gray-700 leading-relaxed whitespace-pre-line">
            {member?.about}
          </p>
        </div>
      )}

      {!canViewField(privacy?.bio) && member?.about && (
        <div className="bg-gray-50 border border-gray-200 rounded-lg p-4 text-center">
          <p className="text-gray-600 text-sm">This information is only visible to members</p>
        </div>
      )}

      {/* Basic Information */}
      <div>
        <h3 className="text-lg font-semibold text-gray-900 mb-3">Basic Information</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {canViewField(privacy?.location) && member?.location && (
            <div className="flex items-start gap-3">
              <MapPin className="text-gray-400 mt-0.5" size={20} />
              <div>
                <p className="text-sm text-gray-500">Location</p>
                <p className="text-gray-900 font-medium">{member?.location}</p>
              </div>
            </div>
          )}

          {canViewField(privacy?.industry) && member?.industry && (
            <div className="flex items-start gap-3">
              <Briefcase className="text-gray-400 mt-0.5" size={20} />
              <div>
                <p className="text-sm text-gray-500">Industry</p>
                <p className="text-gray-900 font-medium">{member?.industry}</p>
              </div>
            </div>
          )}

          {member?.company && (
            <div className="flex items-start gap-3">
              <Building2 className="text-gray-400 mt-0.5" size={20} />
              <div>
                <p className="text-sm text-gray-500">Company</p>
                <p className="text-gray-900 font-medium">{member?.company}</p>
              </div>
            </div>
          )}

          {member?.businessStage && (
            <div className="flex items-start gap-3">
              <TrendingUp className="text-gray-400 mt-0.5" size={20} />
              <div>
                <p className="text-sm text-gray-500">Business Stage</p>
                <p className="text-gray-900 font-medium">{member?.businessStage}</p>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Contact Information */}
      {(canViewField(privacy?.phone) && member?.phone) || member?.email || member?.website && (
        <div>
          <h3 className="text-lg font-semibold text-gray-900 mb-3">Contact Information</h3>
          <div className="space-y-3">
            {member?.email && (
              <div className="flex items-center gap-3">
                <Globe className="text-gray-400" size={20} />
                <a href={`mailto:${member?.email}`} className="text-blue-600 hover:underline">
                  {member?.email}
                </a>
              </div>
            )}

            {canViewField(privacy?.phone) && member?.phone && (
              <div className="flex items-center gap-3">
                <Phone className="text-gray-400" size={20} />
                <a href={`tel:${member?.phone}`} className="text-blue-600 hover:underline">
                  {member?.phone}
                </a>
              </div>
            )}

            {!canViewField(privacy?.phone) && member?.phone && (
              <div className="flex items-center gap-3">
                <Phone className="text-gray-400" size={20} />
                <span className="text-gray-500 text-sm italic">Hidden (Members only)</span>
              </div>
            )}

            {member?.website && (
              <div className="flex items-center gap-3">
                <Globe className="text-gray-400" size={20} />
                <a 
                  href={member?.website?.startsWith('http') ? member?.website : `https://${member?.website}`} 
                  target="_blank" 
                  rel="noopener noreferrer" 
                  className="text-blue-600 hover:underline"
                >
                  {member?.website}
                </a>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Social Links */}
      {(member?.socialLinks?.linkedin || member?.socialLinks?.twitter || member?.socialLinks?.facebook) && (
        <div>
          <h3 className="text-lg font-semibold text-gray-900 mb-3">Social Links</h3>
          <div className="flex gap-3">
            {member?.socialLinks?.linkedin && (
              <a
                href={member?.socialLinks?.linkedin}
                target="_blank"
                rel="noopener noreferrer"
                className="p-2 bg-blue-50 text-blue-600 rounded-lg hover:bg-blue-100 transition-colors"
                title="LinkedIn"
              >
                <Linkedin size={20} />
              </a>
            )}
            {member?.socialLinks?.twitter && (
              <a
                href={member?.socialLinks?.twitter}
                target="_blank"
                rel="noopener noreferrer"
                className="p-2 bg-sky-50 text-sky-600 rounded-lg hover:bg-sky-100 transition-colors"
                title="Twitter"
              >
                <Twitter size={20} />
              </a>
            )}
            {member?.socialLinks?.facebook && (
              <a
                href={member?.socialLinks?.facebook}
                target="_blank"
                rel="noopener noreferrer"
                className="p-2 bg-blue-50 text-blue-700 rounded-lg hover:bg-blue-100 transition-colors"
                title="Facebook"
              >
                <Facebook size={20} />
              </a>
            )}
          </div>
        </div>
      )}

      {/* Skills */}
      {member?.skills?.length > 0 && (
        <div>
          <h3 className="text-lg font-semibold text-gray-900 mb-3">Skills & Expertise</h3>
          <div className="flex flex-wrap gap-2">
            {member?.skills?.map((skill, index) => (
              <span
                key={index}
                className="px-3 py-1.5 bg-blue-50 text-blue-700 rounded-full text-sm font-medium"
              >
                {skill}
              </span>
            ))}
          </div>
        </div>
      )}

      {/* Core Expertise */}
      {member?.expertise?.length > 0 && (
        <div>
          <h3 className="text-lg font-semibold text-gray-900 mb-3">Core Expertise</h3>
          <div className="flex flex-wrap gap-2">
            {member?.expertise?.map((exp, index) => (
              <span
                key={index}
                className="px-3 py-1.5 bg-purple-50 text-purple-700 rounded-full text-sm font-medium"
              >
                {exp}
              </span>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default AboutSection;