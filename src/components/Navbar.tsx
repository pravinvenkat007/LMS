import React, { useState } from 'react';
import { BookOpen, Award, Compass, Sparkles, PlusCircle, User, CheckCircle } from 'lucide-react';

interface NavbarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  currentUser: { name: string; email: string };
  setCurrentUser: (user: { name: string; email: string }) => void;
  onUpdateProfile: (name: string, email: string) => void;
}

export default function Navbar({ activeTab, setActiveTab, currentUser, setCurrentUser, onUpdateProfile }: NavbarProps) {
  const [isEditingProfile, setIsEditingProfile] = useState(false);
  const [profileName, setProfileName] = useState(currentUser.name);
  const [profileEmail, setProfileEmail] = useState(currentUser.email);

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    if (!profileName.trim() || !profileEmail.trim()) return;
    onUpdateProfile(profileName, profileEmail);
    setIsEditingProfile(false);
  };

  const menuItems = [
    { id: 'explore', label: 'Explore', icon: Compass },
    { id: 'learning', label: 'My Learning', icon: BookOpen },
    { id: 'advisor', label: 'AI Advisor', icon: Sparkles },
    { id: 'create', label: 'Create Course', icon: PlusCircle },
  ];

  return (
    <header className="sticky top-0 z-40 w-full border-b border-gray-100 bg-white/80 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        
        {/* Logo */}
        <div className="flex items-center space-x-3 cursor-pointer" onClick={() => setActiveTab('explore')}>
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-600 text-white shadow-md shadow-indigo-100">
            <BookOpen className="h-5 w-5" />
          </div>
          <div>
            <h1 className="text-lg font-bold tracking-tight text-gray-900">E-Academy</h1>
            <p className="text-[10px] font-mono tracking-wider text-indigo-600 uppercase">Interactive LMS</p>
          </div>
        </div>

        {/* Navigation Tabs */}
        <nav className="hidden md:flex space-x-1">
          {menuItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`flex items-center space-x-2 px-4 py-2 rounded-xl text-sm font-medium transition-all duration-200 ${
                  isActive
                    ? 'bg-indigo-50 text-indigo-700 shadow-sm shadow-indigo-50/50'
                    : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
                }`}
              >
                <Icon className={`h-4 w-4 ${isActive ? 'text-indigo-600' : 'text-gray-400'}`} />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        {/* User Profile Controls */}
        <div className="relative">
          {isEditingProfile ? (
            <div className="absolute right-0 top-12 w-80 rounded-2xl border border-gray-100 bg-white p-5 shadow-xl ring-1 ring-black/5">
              <form onSubmit={handleSaveProfile} className="space-y-4">
                <h3 className="text-sm font-semibold text-gray-900">Update Student Profile</h3>
                <div>
                  <label className="block text-xs font-medium text-gray-500 mb-1">Your Full Name</label>
                  <input
                    type="text"
                    value={profileName}
                    onChange={(e) => setProfileName(e.target.value)}
                    className="w-full rounded-lg border border-gray-200 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                    placeholder="John Doe"
                    required
                  />
                  <p className="text-[10px] text-gray-400 mt-1">This name will appear on official certificates.</p>
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-500 mb-1">Email Address</label>
                  <input
                    type="email"
                    value={profileEmail}
                    onChange={(e) => setProfileEmail(e.target.value)}
                    className="w-full rounded-lg border border-gray-200 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                    placeholder="john@example.com"
                    required
                  />
                </div>
                <div className="flex justify-end space-x-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setIsEditingProfile(false)}
                    className="rounded-lg px-3 py-1.5 text-xs font-medium text-gray-600 hover:bg-gray-100"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="flex items-center space-x-1 rounded-lg bg-indigo-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-indigo-700"
                  >
                    <CheckCircle className="h-3 w-3" />
                    <span>Save</span>
                  </button>
                </div>
              </form>
            </div>
          ) : null}

          <div 
            onClick={() => {
              setProfileName(currentUser.name);
              setProfileEmail(currentUser.email);
              setIsEditingProfile(!isEditingProfile);
            }}
            className="flex items-center space-x-3 cursor-pointer rounded-xl border border-gray-100 bg-gray-50 p-1.5 pr-3 hover:bg-gray-100/80 transition-all"
          >
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-100 text-indigo-700 font-semibold text-sm">
              {currentUser.name.charAt(0).toUpperCase()}
            </div>
            <div className="hidden sm:block text-left">
              <p className="text-xs font-semibold text-gray-900 leading-none">{currentUser.name}</p>
              <p className="text-[10px] text-gray-500 leading-none mt-0.5">{currentUser.email}</p>
            </div>
          </div>
        </div>

      </div>

      {/* Mobile navigation bottom bar */}
      <div className="flex md:hidden border-t border-gray-100 bg-white justify-around py-2.5">
        {menuItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={`flex flex-col items-center space-y-0.5 text-[10px] font-medium transition-all ${
                isActive ? 'text-indigo-600' : 'text-gray-500'
              }`}
            >
              <Icon className="h-5 w-5" />
              <span>{item.label}</span>
            </button>
          );
        })}
      </div>
    </header>
  );
}
