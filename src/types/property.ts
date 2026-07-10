export interface Property {
  id: string;
  title: string;
  description: string;
  price: number;
  location: string;
  type: 'Rent' | 'Sale';
  image: string; // Will store compressed base64 webp or local webp asset paths
  beds: number;
  baths: number;
  area: number; // in sq ft
  createdAt: string;
}

export interface User {
  email: string;
  password?: string; // Optional when sending to client / session
  name: string;
}

export interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
}

export type PropertyFilter = {
  search: string;
  type: 'All' | 'Rent' | 'Sale';
  minPrice: number;
  maxPrice: number;
  beds: number | 'Any';
};
