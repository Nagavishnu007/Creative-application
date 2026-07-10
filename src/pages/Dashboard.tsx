import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Plus, Search, LogOut, Home,
  SlidersHorizontal, X, TrendingUp, Users, MapPin, LayoutGrid, Heart, BarChart3
} from 'lucide-react';
import { signOut } from 'firebase/auth';
import { auth } from '../firebase';
import { useAuth } from '../context/AuthContext';
import { useAppTheme } from '../context/AppThemeContext';
import { useToast } from '../context/ToastContext';
import { showNotify } from 'notify-bolt';
import Logo from '../components/ui/Logo';
import Input from '../components/ui/Input';
import StatsCard from '../components/ui/StatsCard';
import type { Property, PropertyFilter } from '../types/property';
import { useProperties } from '../hooks/useProperties';
import PropertyCard from '../components/property/PropertyCard';
import PropertyForm from '../components/property/PropertyForm';
import Dialog from '../components/ui/Dialog';
import PropertyInsights from '../components/property/PropertyInsights';

type ModalMode = 'add' | 'edit' | null;

const Dashboard: React.FC = () => {
  const navigate = useNavigate();
  const { currentUser } = useAuth();
  const { palette } = useAppTheme();
  const { showToast } = useToast();

  // ── Bookmarks & Insights UI states ─────────────────────────────────────────
  const [favorites, setFavorites] = useState<string[]>([]);
  const [favoritesOnly, setFavoritesOnly] = useState<boolean>(false);
  const [showInsights, setShowInsights] = useState<boolean>(false);

  // Sync favorites with user's local storage session
  useEffect(() => {
    if (currentUser) {
      const saved = localStorage.getItem(`realestate_favorites_${currentUser.uid}`);
      if (saved) {
        try {
          setFavorites(JSON.parse(saved));
        } catch (e) {
          console.error(e);
        }
      }
    }
  }, [currentUser]);

  const handleToggleFavorite = (id: string) => {
    if (!currentUser) return;
    const updated = favorites.includes(id)
      ? favorites.filter((favId) => favId !== id)
      : [...favorites, id];
    setFavorites(updated);
    localStorage.setItem(`realestate_favorites_${currentUser.uid}`, JSON.stringify(updated));
  };

  // ── Firestore-backed properties 
  const { properties, loading, addProperty, updateProperty, deleteProperty } = useProperties();

  // ── Modal state 
  const [modalMode, setModalMode] = useState<ModalMode>(null);
  const [selectedProperty, setSelectedProperty] = useState<Property | null>(null);

  // ── Filter state 
  const [showFilters, setShowFilters] = useState<boolean>(false);
  const [filter, setFilter] = useState<PropertyFilter>({
    search: '',
    type: 'All',
    minPrice: 0,
    maxPrice: 0,
    beds: 'Any',
  });

  // ── Logout: calls Firebase signOut with confirmation
  const handleLogout = () => {
    showNotify({
      title: 'Sign Out?',
      message: 'Are you sure you want to log out of your session?',
      variant: 'classic',
      status: 'warning',
      showConfirmButton: true,
      showCancelButton: true,
      confirmButtonText: 'Sign Out',
      cancelButtonText: 'Cancel',
    })
      .then(async (result) => {
        if (result === 'confirm') {
          await signOut(auth);
          navigate('/login');
        }
      })
      .catch(() => {});
  };

  // ── Modal helpers 
  const openAdd = () => { setSelectedProperty(null); setModalMode('add'); };
  const openEdit = (p: Property) => { setSelectedProperty(p); setModalMode('edit'); };
  // ── Delete Confirmation with notify-bolt ──────────────────────────────────
  const openDelete = (id: string) => {
    const prop = properties.find((p) => p.id === id);
    if (!prop) return;

    showNotify({
      title: 'Delete Property?',
      message: `Are you sure you want to delete "${prop.title}"? This action cannot be undone.`,
      variant: 'classic',
      status: 'error',
      showConfirmButton: true,
      showCancelButton: true,
      confirmButtonText: 'Delete',
      cancelButtonText: 'Cancel',
    })
      .then(async (result) => {
        if (result === 'confirm') {
          await deleteProperty(id);
          // clean up favorites if favorited
          if (favorites.includes(id)) {
            const updated = favorites.filter((favId) => favId !== id);
            setFavorites(updated);
            if (currentUser) {
              localStorage.setItem(`realestate_favorites_${currentUser.uid}`, JSON.stringify(updated));
            }
          }
          showToast('Property deleted successfully.', 'success');
        }
      })
      .catch(() => {
        // Cancel or dismiss
      });
  };

  const handleFormSubmit = async (data: Omit<Property, 'id' | 'createdAt'>) => {
    if (modalMode === 'add') {
      await addProperty(data);
      closeModal();
      showToast('🏠 Property added successfully! Your listing is now live.', 'success');
    } else if (modalMode === 'edit' && selectedProperty) {
      await updateProperty(selectedProperty.id, data);
      closeModal();
      showToast('✅ Property updated successfully! Changes have been saved.', 'success');
    } else {
      closeModal();
    }
  };

  const closeModal = () => { setModalMode(null); setSelectedProperty(null); };

  /** Apply all active filters to the properties array */
  const filteredProperties = properties.filter((p) => {
    if (favoritesOnly && !favorites.includes(p.id)) return false;

    const searchLower = filter.search.toLowerCase();
    if (
      searchLower &&
      !p.title.toLowerCase().includes(searchLower) &&
      !p.location.toLowerCase().includes(searchLower)
    ) return false;

    if (filter.type !== 'All' && p.type !== filter.type) return false;

    if (filter.minPrice > 0 && p.price < filter.minPrice) return false;
    if (filter.maxPrice > 0 && p.price > filter.maxPrice) return false;

    if (filter.beds !== 'Any' && p.beds < filter.beds) return false;

    return true;
  });

  // ── Stats for header summary cards ────────────────────────────────────────
  const stats = {
    total: properties.length,
    forSale: properties.filter((p) => p.type === 'Sale').length,
    forRent: properties.filter((p) => p.type === 'Rent').length,
    avgPrice: properties.length
      ? Math.round(properties.reduce((acc, p) => acc + p.price, 0) / properties.length)
      : 0,
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ backgroundColor: `${palette.brand50}` }}>
        <div className="flex flex-col items-center gap-4">
          <div className="w-10 h-10 border-3 border-t-transparent rounded-full animate-spin" style={{ borderColor: `${palette.brand500}`, borderTopColor: 'transparent' }} />
          <p className="text-sm font-medium" style={{ color: palette.brand700 }}>Loading your properties…</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col transition-colors duration-500" style={{ backgroundColor: `${palette.brand50}cc` }}>
      {/* TOP NAV BAR */}
      <header
        className="sticky top-0 z-40 backdrop-blur-xl shadow-sm"
        style={{
          borderBottom: `1px solid ${palette.brand200}`,
          background: `linear-gradient(135deg, rgba(255,255,255,0.95) 60%, ${palette.brand50} 100%)`,
        }}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          {/* Logo */}
          <Logo size="sm" />

          {/* Right side: user greeting + logout */}
          <div className="flex items-center gap-3">
            {currentUser && (
              <div className="hidden sm:flex items-center gap-2">
                <div
                  className="w-8 h-8 rounded-full flex items-center justify-center font-bold text-sm"
                  style={{ backgroundColor: `${palette.brand100}`, color: palette.brand700 }}
                >
                  {(currentUser.displayName ?? currentUser.email ?? 'U').charAt(0).toUpperCase()}
                </div>
                <span className="text-sm font-medium text-slate-700">
                  {currentUser.displayName ?? currentUser.email}
                </span>
              </div>
            )}
            <button
              onClick={handleLogout}
              className="flex items-center gap-1.5 rounded-lg border bg-white px-3 py-1.5 text-xs font-semibold text-slate-600 hover:text-rose-600 hover:border-rose-200 transition-colors"
              style={{ borderColor: palette.brand200 }}
            >
              <LogOut className="w-3.5 h-3.5" />
              Logout
            </button>
          </div>
        </div>
      </header>

      {/* MAIN CONTENT */}
      <main className="flex-1 max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-8 space-y-8">

        {/* --- Hero Banner with theme tint --- */}
        <div
          className="rounded-2xl p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
          style={{
            background: `linear-gradient(135deg, ${palette.brand600} 0%, ${palette.brand800} 100%)`,
            boxShadow: `0 8px 32px ${palette.brand500}40`,
          }}
        >
          <div>
            <h2 className="text-2xl font-bold text-white">
              Property Dashboard
            </h2>
            <p className="text-sm mt-0.5 flex items-center gap-1" style={{ color: `${palette.brand200}` }}>
              <MapPin className="w-3.5 h-3.5" />
              Manage your real estate portfolio
            </p>
          </div>
          <button
            id="add-property-btn"
            onClick={openAdd}
            className="flex items-center gap-2 px-5 py-2.5 rounded-xl font-semibold text-sm transition-all duration-200 hover:scale-105 active:scale-95 self-start sm:self-auto"
            style={{ backgroundColor: 'rgba(255,255,255,0.18)', color: 'white', border: '1px solid rgba(255,255,255,0.3)' }}
          >
            <Plus className="w-4 h-4" />
            Add Property
          </button>
        </div>

        {/* --- Summary Stats Row --- */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <StatsCard label="Total Listings" value={stats.total} icon={Home} color={`bg-slate-100 text-slate-600`} />
          <StatsCard label="For Sale" value={stats.forSale} icon={TrendingUp} color="" customStyle={{ backgroundColor: `${palette.brand100}`, color: palette.brand700 }} />
          <StatsCard label="For Rent" value={stats.forRent} icon={Users} color="bg-blue-100 text-blue-600" />
          <StatsCard label="Avg. Price" value={`$${stats.avgPrice.toLocaleString()}`} icon={LayoutGrid} color="bg-amber-100 text-amber-600" />
        </div>

        {/* --- Search + Filter Bar --- */}
        <div className="card p-4 space-y-3">
          <div className="flex flex-col md:flex-row gap-3">
            {/* Search input — full width on mobile, flex-1 on desktop */}
            <div className="flex-1 min-w-0">
              <Input
                id="search-properties"
                type="text"
                placeholder="Search by title or location…"
                value={filter.search}
                onChange={(e) => setFilter((f) => ({ ...f, search: e.target.value }))}
                icon={Search}
              />
            </div>

            {/* Action buttons — row of 3 buttons, wrap on small screens */}
            <div className="flex flex-wrap items-center gap-2 md:gap-3 md:flex-nowrap">
              {/* Toggle Bookmarks button */}
              <button
                onClick={() => setFavoritesOnly((v) => !v)}
                className={`flex flex-1 md:flex-none items-center justify-center gap-2 rounded-xl border px-3 sm:px-4 py-2 text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                  favoritesOnly
                    ? 'border-rose-400 bg-rose-50 text-rose-700'
                    : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                }`}
              >
                <Heart className={`w-4 h-4 flex-shrink-0 ${favoritesOnly ? 'fill-rose-500 text-rose-500' : 'text-slate-400'}`} />
                <span>Starred ({favorites.length})</span>
              </button>

              {/* Toggle Insights button */}
              <button
                onClick={() => setShowInsights((v) => !v)}
                className={`flex flex-1 md:flex-none items-center justify-center gap-2 rounded-xl border px-3 sm:px-4 py-2 text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                  showInsights
                    ? 'border-brand-400 bg-brand-50 text-brand-700'
                    : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                }`}
              >
                <BarChart3 className="w-4 h-4 flex-shrink-0" />
                <span>Insights</span>
              </button>

              {/* Toggle filters button */}
              <button
                onClick={() => setShowFilters((v) => !v)}
                className={`flex flex-1 md:flex-none items-center justify-center gap-2 rounded-xl border px-3 sm:px-4 py-2 text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                  showFilters
                    ? 'border-brand-400 bg-brand-50 text-brand-700'
                    : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                }`}
              >
                <SlidersHorizontal className="w-4 h-4 flex-shrink-0" />
                <span>Filters</span>
              </button>
            </div>
          </div>

          {/* Collapsible filter options */}
          {showFilters && (
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2 border-t border-slate-100 animate-slide-down">
              {/* Type filter */}
              <div>
                <label className="label text-xs">Type</label>
                <select
                  value={filter.type}
                  onChange={(e) => setFilter((f) => ({ ...f, type: e.target.value as PropertyFilter['type'] }))}
                  className="input-base text-xs"
                >
                  <option value="All">All Types</option>
                  <option value="Sale">For Sale</option>
                  <option value="Rent">For Rent</option>
                </select>
              </div>

              {/* Min price */}
              <div>
                <label className="label text-xs">Min Price ($)</label>
                <input
                  type="number"
                  min={0}
                  value={filter.minPrice || ''}
                  placeholder="0"
                  onChange={(e) => setFilter((f) => ({ ...f, minPrice: Number(e.target.value) }))}
                  className="input-base text-xs"
                />
              </div>

              {/* Max price */}
              <div>
                <label className="label text-xs">Max Price ($)</label>
                <input
                  type="number"
                  min={0}
                  value={filter.maxPrice || ''}
                  placeholder="Any"
                  onChange={(e) => setFilter((f) => ({ ...f, maxPrice: Number(e.target.value) }))}
                  className="input-base text-xs"
                />
              </div>

              {/* Min beds */}
              <div>
                <label className="label text-xs">Min Bedrooms</label>
                <select
                  value={filter.beds}
                  onChange={(e) => {
                    const val = e.target.value;
                    setFilter((f) => ({ ...f, beds: val === 'Any' ? 'Any' : Number(val) }));
                  }}
                  className="input-base text-xs"
                >
                  <option value="Any">Any</option>
                  {[1, 2, 3, 4, 5].map((n) => (
                    <option key={n} value={n}>{n}+</option>
                  ))}
                </select>
              </div>

              {/* Clear filters */}
              <button
                onClick={() => setFilter({ search: '', type: 'All', minPrice: 0, maxPrice: 0, beds: 'Any' })}
                className="col-span-2 sm:col-span-4 flex items-center justify-center gap-1.5 text-xs text-slate-500 hover:text-rose-600 transition-colors py-1"
              >
                <X className="w-3.5 h-3.5" />
                Clear all filters
              </button>
            </div>
          )}
        </div>

        {/* --- Collapsible Portfolio Insights Panel --- */}
        {showInsights && (
          <div className="animate-slide-down">
            <PropertyInsights properties={filteredProperties} />
          </div>
        )}

        {/* --- Property Grid --- */}
        <div>
          {/* Results count */}
          <p className="text-sm text-slate-500 mb-4">
            Showing <span className="font-semibold text-slate-900">{filteredProperties.length}</span> of{' '}
            <span className="font-semibold text-slate-900">{properties.length}</span> properties
          </p>

          {filteredProperties.length === 0 ? (
            /* Empty state */
            <div className="card flex flex-col items-center justify-center py-20 text-center gap-4">
              <div className="w-16 h-16 rounded-2xl bg-slate-100 flex items-center justify-center">
                <Home className="w-8 h-8 text-slate-400" />
              </div>
              <div>
                <p className="font-semibold text-slate-700">No properties found</p>
                <p className="text-sm text-slate-400 mt-1">
                  {filter.search || filter.type !== 'All'
                    ? 'Try adjusting your filters'
                    : 'Click "Add Property" to get started'}
                </p>
              </div>
              {(filter.search || filter.type !== 'All') && (
                <button
                  onClick={() => setFilter({ search: '', type: 'All', minPrice: 0, maxPrice: 0, beds: 'Any' })}
                  className="btn-secondary text-xs"
                >
                  <X className="w-3.5 h-3.5" />
                  Clear filters
                </button>
              )}
            </div>
          ) : (
            /* Property cards grid — responsive: 1 col → 2 col → 3 col */
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredProperties.map((property, index) => (
                <div
                  key={property.id}
                  className="animate-slide-up"
                  style={{ animationDelay: `${index * 60}ms`, animationFillMode: 'both' }}
                >
                  <PropertyCard
                    property={property}
                    onEdit={openEdit}
                    onDelete={openDelete}
                    isFavorite={favorites.includes(property.id)}
                    onToggleFavorite={handleToggleFavorite}
                  />
                </div>
              ))}
            </div>
          )}
        </div>
      </main>

      {/* ADD PROPERTY MODAL */}
      <Dialog
        isOpen={modalMode === 'add'}
        onClose={closeModal}
        title="Add New Property"
        description="Fill in the details to list a new property."
      >
        <PropertyForm onSubmit={handleFormSubmit} onCancel={closeModal} />
      </Dialog>

      {/* EDIT PROPERTY MODAL */}
      <Dialog
        isOpen={modalMode === 'edit'}
        onClose={closeModal}
        title="Edit Property"
        description="Update the details of this property listing."
      >
        {selectedProperty && (
          <PropertyForm
            initialData={selectedProperty}
            onSubmit={handleFormSubmit}
            onCancel={closeModal}
          />
        )}
      </Dialog>
    </div>
  );
};

export default Dashboard;
