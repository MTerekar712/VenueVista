import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';

const FavoritesContext = createContext(null);

const STORAGE_KEY = 'venuevista_favorites';

function loadFavorites() {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    return stored ? JSON.parse(stored) : [];
  } catch {
    return [];
  }
}

export function FavoritesProvider({ children }) {
  const [favorites, setFavorites] = useState(loadFavorites);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(favorites));
  }, [favorites]);

  const addFavorite = useCallback((venueId) => {
    setFavorites((prev) => {
      if (prev.includes(venueId)) return prev;
      return [...prev, venueId];
    });
  }, []);

  const removeFavorite = useCallback((venueId) => {
    setFavorites((prev) => prev.filter((id) => id !== venueId));
  }, []);

  const isFavorite = useCallback(
    (venueId) => favorites.includes(venueId),
    [favorites]
  );

  const favoritesCount = favorites.length;

  return (
    <FavoritesContext.Provider
      value={{ favorites, addFavorite, removeFavorite, isFavorite, favoritesCount }}
    >
      {children}
    </FavoritesContext.Provider>
  );
}

export function useFavorites() {
  const context = useContext(FavoritesContext);
  if (!context) {
    throw new Error('useFavorites must be used within a FavoritesProvider');
  }
  return context;
}

export default FavoritesContext;
