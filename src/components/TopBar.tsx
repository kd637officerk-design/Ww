import React, { useState, useRef, useEffect } from 'react';
import {
  Menu,
  Search,
  LayoutGrid,
  Rows3,
  ArrowUpDown,
  SlidersHorizontal,
  X,
  Sparkles,
  Settings,
  Video,
  Mic,
  Paintbrush,
  Heart,
  Cloud,
  Wallpaper,
  Plus,
  BookOpen,
  ArrowRight,
} from 'lucide-react';
import { AppSettings } from '../types';
import { PWAInstallButton } from './PWAInstallButton';

export interface QuickFeatureAction {
  id: string;
  label: string;
  description: string;
  keywords: string[];
  icon: 'ai' | 'video' | 'wallpaper' | 'voice' | 'draw' | 'likes' | 'cloud' | 'settings' | 'note' | 'notebook';
  onTrigger: () => void;
}

interface TopBarProps {
  onOpenDrawer: () => void;
  searchQuery: string;
  onSearchChange: (q: string) => void;
  viewMode: 'grid' | 'list';
  onToggleViewMode: () => void;
  onOpenSortModal: () => void;
  onOpenFilterModal: () => void;
  onOpenAiGenerator: () => void;
  onOpenAccountModal: () => void;
  onOpenSettings: () => void;
  settings: AppSettings;
  activeFilterCount: number;
  quickFeatures?: QuickFeatureAction[];
}

export const TopBar: React.FC<TopBarProps> = ({
  onOpenDrawer,
  searchQuery,
  onSearchChange,
  viewMode,
  onToggleViewMode,
  onOpenSortModal,
  onOpenFilterModal,
  onOpenAiGenerator,
  onOpenAccountModal,
  onOpenSettings,
  settings,
  activeFilterCount,
  quickFeatures = [],
}) => {
  const [isSearchFocused, setIsSearchFocused] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setIsSearchFocused(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const trimmed = searchQuery.trim().toLowerCase();
  const matchedFeatures = trimmed
    ? quickFeatures.filter(
        (f) =>
          f.label.toLowerCase().includes(trimmed) ||
          f.description.toLowerCase().includes(trimmed) ||
          f.keywords.some((k) => k.toLowerCase().includes(trimmed))
      )
    : [];

  const renderFeatureIcon = (icon: QuickFeatureAction['icon']) => {
    switch (icon) {
      case 'ai':
        return <Sparkles className="w-4 h-4 text-amber-400" />;
      case 'video':
        return <Video className="w-4 h-4 text-purple-400" />;
      case 'wallpaper':
        return <Wallpaper className="w-4 h-4 text-cyan-400" />;
      case 'voice':
        return <Mic className="w-4 h-4 text-blue-400" />;
      case 'draw':
        return <Paintbrush className="w-4 h-4 text-emerald-400" />;
      case 'likes':
        return <Heart className="w-4 h-4 text-rose-400" />;
      case 'cloud':
        return <Cloud className="w-4 h-4 text-sky-400" />;
      case 'settings':
        return <Settings className="w-4 h-4 text-amber-300" />;
      case 'notebook':
        return <BookOpen className="w-4 h-4 text-purple-300" />;
      case 'note':
      default:
        return <Plus className="w-4 h-4 text-amber-400" />;
    }
  };

  return (
    <header className="sticky top-0 z-30 px-3 pt-3 pb-2 transition-all">
      <div ref={containerRef} className="relative max-w-4xl mx-auto">
        {/* Search & Actions Bar */}
        <div className="flex items-center gap-1.5 sm:gap-2 bg-[#25221d]/90 backdrop-blur-md text-[#e6e2de] rounded-full px-3 sm:px-3.5 py-2 border border-[#3d372e] shadow-lg">
          {/* Hamburger Menu button */}
          <button
            onClick={onOpenDrawer}
            className="p-1.5 rounded-full hover:bg-white/10 text-neutral-300 hover:text-white transition shrink-0"
            aria-label="Open menu"
          >
            <Menu className="w-5 h-5" />
          </button>

          {/* Search Input with Search Icon */}
          <div className="flex-1 flex items-center min-w-0 gap-1.5 pl-1">
            <Search className="w-4 h-4 text-neutral-400 shrink-0" />
            <input
              type="text"
              value={searchQuery}
              onFocus={() => setIsSearchFocused(true)}
              onChange={(e) => {
                onSearchChange(e.target.value);
                setIsSearchFocused(true);
              }}
              onKeyDown={(e) => {
                if (e.key === 'Escape') {
                  onSearchChange('');
                  setIsSearchFocused(false);
                }
              }}
              placeholder="Search notes, notebooks, features..."
              className="w-full bg-transparent text-sm text-white placeholder-neutral-400 focus:outline-none"
            />
            {searchQuery && (
              <button
                onClick={() => onSearchChange('')}
                className="p-1 rounded-full hover:bg-white/10 text-neutral-400 hover:text-white transition shrink-0"
                aria-label="Clear search"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          {/* AI Quick Generator Button */}
          <button
            onClick={onOpenAiGenerator}
            className="flex items-center gap-1 px-2.5 py-1 rounded-full bg-amber-500/15 hover:bg-amber-500/25 text-amber-300 text-xs font-medium border border-amber-500/30 transition shrink-0"
            title="AI 4K Generator"
          >
            <Sparkles className="w-3.5 h-3.5 text-amber-400" />
            <span className="hidden sm:inline">AI 4K</span>
          </button>

          {/* Grid / List Layout toggle */}
          <button
            onClick={onToggleViewMode}
            className="p-1.5 rounded-full hover:bg-white/10 text-neutral-300 hover:text-white transition shrink-0"
            title={viewMode === 'grid' ? 'Switch to list view' : 'Switch to grid view'}
          >
            {viewMode === 'grid' ? (
              <Rows3 className="w-5 h-5" />
            ) : (
              <LayoutGrid className="w-5 h-5" />
            )}
          </button>

          {/* Sort Modal Button */}
          <button
            onClick={onOpenSortModal}
            className="p-1.5 rounded-full hover:bg-white/10 text-neutral-300 hover:text-white transition shrink-0"
            title="Sort notes"
          >
            <ArrowUpDown className="w-5 h-5" />
          </button>

          {/* Filter / Sliders Button */}
          <button
            onClick={onOpenFilterModal}
            className="relative p-1.5 rounded-full hover:bg-white/10 text-neutral-300 hover:text-white transition shrink-0"
            title="Filter notes"
          >
            <SlidersHorizontal className="w-5 h-5" />
            {activeFilterCount > 0 && (
              <span className="absolute top-0 right-0 w-2 h-2 rounded-full bg-amber-500 ring-2 ring-[#25221d]" />
            )}
          </button>

          {/* Install / Download App Button */}
          <PWAInstallButton variant="icon" />

          {/* Settings Wheel Button */}
          <button
            onClick={onOpenSettings}
            className="group p-1.5 rounded-full hover:bg-white/10 text-neutral-300 hover:text-amber-400 transition shrink-0"
            title="Settings"
            aria-label="Open settings"
          >
            <Settings className="w-5 h-5 group-hover:rotate-45 transition-transform duration-300" />
          </button>

          {/* Profile Avatar Button */}
          <button
            onClick={onOpenAccountModal}
            className="relative rounded-full ring-2 ring-amber-500/40 hover:ring-amber-400 transition ml-0.5 shrink-0"
            title={settings.userAccount.email}
          >
            <img
              src={settings.userAccount.avatar}
              alt={settings.userAccount.name}
              className="w-7 h-7 rounded-full object-cover"
            />
          </button>
        </div>

        {/* Live Feature Search Results Dropdown */}
        {isSearchFocused && matchedFeatures.length > 0 && (
          <div className="absolute left-0 right-0 mt-2 rounded-2xl bg-[#1e1b17]/95 backdrop-blur-xl border border-[#3d372e] shadow-2xl overflow-hidden z-40">
            <div className="px-3.5 py-2 border-b border-white/5 flex items-center justify-between text-[11px] font-semibold uppercase tracking-wider text-neutral-400">
              <span>Jump to Feature</span>
              <span>{matchedFeatures.length} found</span>
            </div>
            <div className="max-h-64 overflow-y-auto divide-y divide-white/5">
              {matchedFeatures.map((feat) => (
                <button
                  key={feat.id}
                  onClick={() => {
                    feat.onTrigger();
                    onSearchChange('');
                    setIsSearchFocused(false);
                  }}
                  className="w-full flex items-center justify-between gap-3 px-4 py-2.5 hover:bg-white/10 text-left transition group"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="p-2 rounded-xl bg-white/5 border border-white/5 shrink-0">
                      {renderFeatureIcon(feat.icon)}
                    </div>
                    <div className="min-w-0">
                      <div className="text-sm font-semibold text-white truncate">
                        {feat.label}
                      </div>
                      <div className="text-xs text-neutral-400 truncate">
                        {feat.description}
                      </div>
                    </div>
                  </div>
                  <ArrowRight className="w-4 h-4 text-neutral-500 group-hover:text-amber-400 group-hover:translate-x-0.5 transition shrink-0" />
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    </header>
  );
};
