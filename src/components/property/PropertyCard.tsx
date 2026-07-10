import React from 'react';
import { MapPin, Bed, Bath, Maximize2, Pencil, Trash2, TrendingUp, Heart } from 'lucide-react';
import type { Property } from '../../types/property';
import LazyImage from '../ui/LazyImage';

interface PropertyCardProps {
  property: Property;
  onEdit: (property: Property) => void;
  onDelete: (id: string) => void;
  isFavorite?: boolean;
  onToggleFavorite?: (id: string) => void;
}

/** Format price as currency — shows $/mo for Rent, $X,XXX,XXX for Sale */
const formatPrice = (price: number, type: Property['type']): string => {
  if (type === 'Rent') {
    return `$${price.toLocaleString()}/mo`;
  }
  return `$${price.toLocaleString()}`;
};

/** Format the creation date as a relative label, e.g. "2 days ago" */
const timeAgo = (iso: string): string => {
  const diff = Date.now() - new Date(iso).getTime();
  const days = Math.floor(diff / (1000 * 60 * 60 * 24));
  if (days === 0) return 'Today';
  if (days === 1) return 'Yesterday';
  return `${days} days ago`;
};

const PropertyCard: React.FC<PropertyCardProps> = ({
  property,
  onEdit,
  onDelete,
  isFavorite = false,
  onToggleFavorite,
}) => {
  return (
    <div className="card group flex flex-col overflow-hidden hover:-translate-y-1 transition-all duration-300">
      {/* Image area with lazy loading and type badge overlay */}
      <div className="relative h-52 overflow-hidden bg-slate-100 flex-shrink-0">
        <LazyImage
          src={property.image}
          alt={property.title}
          className="absolute inset-0 w-full h-full group-hover:scale-105 transition-transform duration-500"
        />

        {/* Gradient overlay for readability */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent" />

        {/* Type badge — top left */}
        <span className={property.type === 'Rent' ? 'badge-rent absolute top-3 left-3' : 'badge-sale absolute top-3 left-3'}>
          {property.type === 'Rent' ? '🔑 For Rent' : '🏷️ For Sale'}
        </span>

        {/* Action buttons — top right, fade in on hover */}
        <div className="absolute top-3 right-3 flex gap-1.5 opacity-0 group-hover:opacity-100 transition-opacity duration-200">
          <button
            onClick={() => onEdit(property)}
            aria-label={`Edit ${property.title}`}
            className="w-8 h-8 rounded-lg bg-white/90 backdrop-blur-sm flex items-center justify-center text-slate-600 hover:text-brand-600 hover:bg-white transition-colors shadow-sm"
          >
            <Pencil className="w-3.5 h-3.5" />
          </button>
          <button
            onClick={() => onDelete(property.id)}
            aria-label={`Delete ${property.title}`}
            className="w-8 h-8 rounded-lg bg-white/90 backdrop-blur-sm flex items-center justify-center text-slate-600 hover:text-rose-600 hover:bg-white transition-colors shadow-sm"
          >
            <Trash2 className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Favorite button — bottom right */}
        <button
          onClick={(e) => {
            e.stopPropagation();
            onToggleFavorite?.(property.id);
          }}
          aria-label={isFavorite ? 'Remove from favorites' : 'Add to favorites'}
          className={`absolute bottom-3 right-3 w-8 h-8 rounded-full flex items-center justify-center shadow-md transition-all duration-300 z-10 ${
            isFavorite
              ? 'bg-rose-500 text-white scale-110 hover:bg-rose-600 animate-pulse-subtle'
              : 'bg-white/90 backdrop-blur-sm text-slate-500 hover:text-rose-500 hover:scale-105'
          }`}
        >
          <Heart className={`w-4 h-4 ${isFavorite ? 'fill-current' : ''}`} />
        </button>

        {/* Price tag — bottom left over image */}
        <div className="absolute bottom-3 left-3">

          <span className="flex items-center gap-1 rounded-lg bg-slate-900/80 backdrop-blur-sm px-2.5 py-1 text-sm font-bold text-white">
            <TrendingUp className="w-3.5 h-3.5 text-brand-400" />
            {formatPrice(property.price, property.type)}
          </span>
        </div>
      </div>

      {/* Card body */}
      <div className="flex flex-col flex-1 p-4 gap-3">
        {/* Title */}
        <h3 className="font-bold text-slate-900 text-base leading-snug line-clamp-1 group-hover:text-brand-700 transition-colors">
          {property.title}
        </h3>

        {/* Location */}
        <div className="flex items-center gap-1.5 text-sm text-slate-500">
          <MapPin className="w-3.5 h-3.5 text-brand-500 flex-shrink-0" />
          <span className="truncate">{property.location}</span>
        </div>

        {/* Description */}
        <p className="text-xs text-slate-500 line-clamp-2 leading-relaxed">
          {property.description}
        </p>

        {/* Stats row — beds, baths, area */}
        <div className="flex items-center gap-4 pt-1 border-t border-slate-50">
          <div className="flex items-center gap-1.5 text-xs text-slate-600 font-medium">
            <Bed className="w-3.5 h-3.5 text-slate-400" />
            {property.beds} Beds
          </div>
          <div className="flex items-center gap-1.5 text-xs text-slate-600 font-medium">
            <Bath className="w-3.5 h-3.5 text-slate-400" />
            {property.baths} Baths
          </div>
          <div className="flex items-center gap-1.5 text-xs text-slate-600 font-medium">
            <Maximize2 className="w-3.5 h-3.5 text-slate-400" />
            {property.area.toLocaleString()} sqft
          </div>
        </div>

        {/* Footer — listed date */}
        <p className="text-xs text-slate-400 mt-auto">
          Listed {timeAgo(property.createdAt)}
        </p>
      </div>
    </div>
  );
};

export default PropertyCard;
