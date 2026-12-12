import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { readStorage, removeStorage, writeStorage } from '../utils/storage';

const AuthContext = createContext(null);

const USERS_KEY = 'luxeAutoUsers';
const CURRENT_USER_KEY = 'luxeAutoCurrentUser';
const PREFS_KEY = 'luxeAutoPreferences';

function getScopeKey(user) {
  return user?.email ? user.email.toLowerCase() : 'guest';
}

// Lightweight non-reversible demo hash so plain-text passwords are never stored
function hashDemoSecret(value = '') {
  let hash = 2166136261;
  for (let i = 0; i < value.length; i++) {
    hash ^= value.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return `h_${(hash >>> 0).toString(16)}`;
}

export function AuthProvider({ children }) {
  const [currentUser, setCurrentUser] = useState(() =>
    readStorage(CURRENT_USER_KEY, null)
  );
  const [preferences, setPreferences] = useState(() =>
    readStorage(PREFS_KEY, { defaultCategory: 'All', showSpecs: true })
  );
  const [garageTick, setGarageTick] = useState(0);

  const scope = getScopeKey(currentUser);
  const wishlistKey = `luxeAutoWishlist_${scope}`;
  const configsKey = `luxeAutoConfigs_${scope}`;
  const recentKey = `luxeAutoRecentlyViewed_${scope}`;

  useEffect(() => {
    writeStorage(PREFS_KEY, preferences);
  }, [preferences]);

  const wishlist = useMemo(
    () => readStorage(wishlistKey, []),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [wishlistKey, garageTick]
  );

  const savedConfigs = useMemo(
    () => readStorage(configsKey, []),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [configsKey, garageTick]
  );

  const recentlyViewed = useMemo(
    () => readStorage(recentKey, []),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [recentKey, garageTick]
  );

  const toggleWishlist = useCallback(
    (carId) => {
      const current = readStorage(wishlistKey, []);
      const isRemoving = current.includes(carId);
      const next = isRemoving
        ? current.filter((id) => id !== carId)
        : [...current, carId];
      writeStorage(wishlistKey, next);
      setGarageTick((t) => t + 1);
      return !isRemoving;
    },
    [wishlistKey]
  );

  const addRecentlyViewed = useCallback(
    (carId) => {
      if (!carId) return;
      const current = readStorage(recentKey, []);
      const next = [carId, ...current.filter((id) => id !== carId)].slice(0, 4);
      writeStorage(recentKey, next);
      setGarageTick((t) => t + 1);
    },
    [recentKey]
  );

  const saveUserConfiguration = useCallback(
    (entry) => {
      const existing = readStorage(configsKey, []);
      const record = {
        ...entry,
        id: entry.id || `cfg_${Date.now()}`,
        savedAt: new Date().toISOString(),
        userEmail: scope,
      };
      const next = [record, ...existing.filter((c) => c.id !== record.id)].slice(
        0,
        20
      );
      writeStorage(configsKey, next);
      setGarageTick((t) => t + 1);
      return record;
    },
    [configsKey, scope]
  );

  const deleteUserConfiguration = useCallback(
    (configId) => {
      const existing = readStorage(configsKey, []);
      const next = existing.filter((c) => c.id !== configId);
      writeStorage(configsKey, next);
      setGarageTick((t) => t + 1);
    },
    [configsKey]
  );

  const updatePreferences = useCallback((patch) => {
    setPreferences((prev) => ({ ...prev, ...patch }));
  }, []);

  const login = (email, password) => {
    const users = readStorage(USERS_KEY, []);
    const hashed = hashDemoSecret(password);
    const user = users.find(
      (u) =>
        u.email.toLowerCase() === email.toLowerCase() &&
        (u.passwordHash ? u.passwordHash === hashed : u.password === password)
    );
    if (!user) {
      return {
        ok: false,
        error:
          users.length === 0
            ? 'No account found. Please register first.'
            : 'Incorrect email or password. Please try again.',
      };
    }
    const sessionUser = {
      name: user.name,
      email: user.email,
      phone: user.phone || '',
    };
    writeStorage(CURRENT_USER_KEY, sessionUser);
    setCurrentUser(sessionUser);
    return { ok: true, user: sessionUser };
  };

  const register = ({ name, email, phone, password }) => {
    const users = readStorage(USERS_KEY, []);
    if (users.find((u) => u.email.toLowerCase() === email.toLowerCase())) {
      return {
        ok: false,
        error: 'An account with this email already exists. Sign in instead.',
      };
    }
    users.push({
      name,
      email,
      phone,
      passwordHash: hashDemoSecret(password),
    });
    writeStorage(USERS_KEY, users);

    const sessionUser = { name, email, phone: phone || '' };
    writeStorage(CURRENT_USER_KEY, sessionUser);
    setCurrentUser(sessionUser);
    return { ok: true, user: sessionUser };
  };

  const logout = () => {
    removeStorage(CURRENT_USER_KEY);
    setCurrentUser(null);
  };

  return (
    <AuthContext.Provider
      value={{
        currentUser,
        wishlist,
        savedConfigs,
        recentlyViewed,
        preferences,
        toggleWishlist,
        addRecentlyViewed,
        saveUserConfiguration,
        deleteUserConfiguration,
        updatePreferences,
        login,
        register,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return ctx;
}
