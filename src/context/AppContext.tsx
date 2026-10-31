import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import {
  SmartBin,
  Vehicle,
  Worker,
  CollectionTask,
  OptimizedRoute,
  SystemNotification,
  WasteScanResult,
  UserProfile,
  PageId,
} from '../types';
import {
  auth,
  db,
  onAuthStateChanged,
  signInWithPopup,
  signOut,
  googleProvider,
  INITIAL_BINS,
  INITIAL_VEHICLES,
  INITIAL_WORKERS,
  INITIAL_ROUTES,
  INITIAL_NOTIFICATIONS,
} from '../services/firebase';
import {
  collection,
  doc,
  setDoc,
  getDocs,
  onSnapshot,
  deleteDoc,
  updateDoc,
} from 'firebase/firestore';

interface AppContextType {
  user: UserProfile | null;
  loadingAuth: boolean;
  currentPage: PageId;
  navigateTo: (page: PageId) => void;
  bins: SmartBin[];
  vehicles: Vehicle[];
  workers: Worker[];
  routes: OptimizedRoute[];
  notifications: SystemNotification[];
  wasteScans: WasteScanResult[];
  unreadAlertsCount: number;
  addBin: (bin: Omit<SmartBin, 'id' | 'updatedAt'>) => Promise<void>;
  updateBin: (id: string, updates: Partial<SmartBin>) => Promise<void>;
  deleteBin: (id: string) => Promise<void>;
  collectBinNow: (id: string) => Promise<void>;
  addWasteScan: (scan: WasteScanResult) => void;
  markNotificationRead: (id: string) => void;
  markAllNotificationsRead: () => void;
  loginWithGoogle: () => Promise<void>;
  loginAsDemo: (role?: UserProfile['role']) => void;
  logout: () => Promise<void>;
  selectedBinId: string | null;
  setSelectedBinId: (id: string | null) => void;
  toastMessage: string | null;
  showToast: (msg: string) => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export const AppProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [currentPage, setCurrentPage] = useState<PageId>('landing');
  const [user, setUser] = useState<UserProfile | null>(() => {
    const saved = localStorage.getItem('ecotrack_user');
    return saved ? JSON.parse(saved) : null;
  });
  const [loadingAuth, setLoadingAuth] = useState<boolean>(true);

  // Core Data States
  const [bins, setBins] = useState<SmartBin[]>(() => {
    const saved = localStorage.getItem('ecotrack_bins');
    return saved ? JSON.parse(saved) : INITIAL_BINS;
  });
  const [vehicles, setVehicles] = useState<Vehicle[]>(() => {
    const saved = localStorage.getItem('ecotrack_vehicles');
    return saved ? JSON.parse(saved) : INITIAL_VEHICLES;
  });
  const [workers, setWorkers] = useState<Worker[]>(() => {
    const saved = localStorage.getItem('ecotrack_workers');
    return saved ? JSON.parse(saved) : INITIAL_WORKERS;
  });
  const [routes, setRoutes] = useState<OptimizedRoute[]>(() => {
    const saved = localStorage.getItem('ecotrack_routes');
    return saved ? JSON.parse(saved) : INITIAL_ROUTES;
  });
  const [notifications, setNotifications] = useState<SystemNotification[]>(() => {
    const saved = localStorage.getItem('ecotrack_notifs');
    return saved ? JSON.parse(saved) : INITIAL_NOTIFICATIONS;
  });
  const [wasteScans, setWasteScans] = useState<WasteScanResult[]>(() => {
    const saved = localStorage.getItem('ecotrack_scans');
    return saved ? JSON.parse(saved) : [];
  });

  const [selectedBinId, setSelectedBinId] = useState<string | null>('bin-101');
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 4000);
  };

  // Sync with Firebase Auth
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (fbUser) => {
      if (fbUser) {
        const profile: UserProfile = {
          uid: fbUser.uid,
          email: fbUser.email,
          displayName: fbUser.displayName || 'Operations Lead',
          photoURL: fbUser.photoURL,
          role: 'admin',
          organization: 'Metro Urban Cleantech District',
          isDemo: false,
        };
        setUser(profile);
        localStorage.setItem('ecotrack_user', JSON.stringify(profile));
      } else {
        // If not authenticated and no demo user, keep null
        if (!user?.isDemo) {
          setUser(null);
          localStorage.removeItem('ecotrack_user');
        }
      }
      setLoadingAuth(false);
    });

    return () => unsubscribe();
  }, []);

  // Sync to local storage
  useEffect(() => {
    localStorage.setItem('ecotrack_bins', JSON.stringify(bins));
  }, [bins]);

  useEffect(() => {
    localStorage.setItem('ecotrack_vehicles', JSON.stringify(vehicles));
  }, [vehicles]);

  useEffect(() => {
    localStorage.setItem('ecotrack_workers', JSON.stringify(workers));
  }, [workers]);

  useEffect(() => {
    localStorage.setItem('ecotrack_routes', JSON.stringify(routes));
  }, [routes]);

  useEffect(() => {
    localStorage.setItem('ecotrack_notifs', JSON.stringify(notifications));
  }, [notifications]);

  useEffect(() => {
    localStorage.setItem('ecotrack_scans', JSON.stringify(wasteScans));
  }, [wasteScans]);

  // Real-time Firestore sync when authenticated
  useEffect(() => {
    if (!user || user.isDemo) return;

    try {
      const binsCol = collection(db, 'bins');
      const unsubscribe = onSnapshot(binsCol, (snapshot) => {
        if (!snapshot.empty) {
          const loadedBins: SmartBin[] = [];
          snapshot.forEach((doc) => {
            loadedBins.push({ id: doc.id, ...(doc.data() as any) });
          });
          setBins(loadedBins);
        }
      }, (err) => {
        console.warn('Firestore snapshot error (falling back to local):', err);
      });

      return () => unsubscribe();
    } catch (e) {
      console.warn('Firestore listener setup failed:', e);
    }
  }, [user]);

  const navigateTo = (page: PageId) => {
    setCurrentPage(page);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const loginWithGoogle = async () => {
    try {
      const res = await signInWithPopup(auth, googleProvider);
      if (res.user) {
        showToast(`Welcome back, ${res.user.displayName || 'Operator'}!`);
        navigateTo('dashboard');
      }
    } catch (err: any) {
      console.error('Google sign-in error:', err);
      showToast(err.message || 'Sign in failed. Using Operator session.');
      loginAsDemo('admin');
    }
  };

  const loginAsDemo = (role: UserProfile['role'] = 'admin') => {
    const demoProfile: UserProfile = {
      uid: 'demo-operator-01',
      email: 'operator@ecotrack.ai',
      displayName: 'Alex Greenfield (Lead Dispatcher)',
      photoURL: null,
      role,
      organization: 'Central Eco-District Command',
      isDemo: true,
    };
    setUser(demoProfile);
    localStorage.setItem('ecotrack_user', JSON.stringify(demoProfile));
    showToast(`Logged in as ${demoProfile.displayName}`);
    navigateTo('dashboard');
  };

  const logout = async () => {
    try {
      await signOut(auth);
    } catch (e) {
      // Ignore
    }
    setUser(null);
    localStorage.removeItem('ecotrack_user');
    showToast('Signed out successfully');
    navigateTo('landing');
  };

  const addBin = async (binData: Omit<SmartBin, 'id' | 'updatedAt'>) => {
    const newId = `bin-${Date.now().toString().slice(-4)}`;
    const newBin: SmartBin = {
      ...binData,
      id: newId,
      updatedAt: new Date().toISOString(),
      historicalFills: [binData.fillLevel],
    };

    setBins((prev) => [newBin, ...prev]);

    // Try Firestore write
    if (user && !user.isDemo) {
      try {
        await setDoc(doc(db, 'bins', newId), newBin);
      } catch (err) {
        console.error('Firestore save failed:', err);
      }
    }

    showToast(`Smart Bin ${newBin.code} created and paired with sensor!`);
  };

  const updateBin = async (id: string, updates: Partial<SmartBin>) => {
    setBins((prev) =>
      prev.map((b) => (b.id === id ? { ...b, ...updates, updatedAt: new Date().toISOString() } : b))
    );

    if (user && !user.isDemo) {
      try {
        await updateDoc(doc(db, 'bins', id), updates);
      } catch (err) {
        console.error('Firestore update failed:', err);
      }
    }

    showToast('Bin details updated successfully');
  };

  const deleteBin = async (id: string) => {
    setBins((prev) => prev.filter((b) => b.id !== id));
    if (selectedBinId === id) setSelectedBinId(null);

    if (user && !user.isDemo) {
      try {
        await deleteDoc(doc(db, 'bins', id));
      } catch (err) {
        console.error('Firestore delete failed:', err);
      }
    }

    showToast('Bin decommissioned from active grid');
  };

  const collectBinNow = async (id: string) => {
    const target = bins.find((b) => b.id === id);
    if (!target) return;

    const oldLevel = target.fillLevel;
    const kgSaved = Math.round((oldLevel / 100) * target.capacityLiters * 0.45);

    updateBin(id, {
      fillLevel: 5,
      status: 'normal',
      lastCollection: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) + ' Just now',
    });

    // Add notification
    const notif: SystemNotification = {
      id: `notif-${Date.now()}`,
      type: 'system',
      severity: 'info',
      title: `Collection Logged: ${target.code}`,
      message: `Emptied ${oldLevel}% fill level at ${target.location}. Approx. ${kgSaved} kg waste recovered.`,
      read: false,
      createdAt: 'Just now',
    };
    setNotifications((prev) => [notif, ...prev]);
    showToast(`Bin ${target.code} emptied! Status set to Normal (5%).`);
  };

  const addWasteScan = (scan: WasteScanResult) => {
    setWasteScans((prev) => [scan, ...prev]);
    showToast(`AI Classified: ${scan.itemDetected} (${scan.confidence}%)`);
  };

  const markNotificationRead = (id: string) => {
    setNotifications((prev) =>
      prev.map((n) => (n.id === id ? { ...n, read: true } : n))
    );
  };

  const markAllNotificationsRead = () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
    showToast('All notifications marked as read');
  };

  const unreadAlertsCount = notifications.filter((n) => !n.read).length;

  return (
    <AppContext.Provider
      value={{
        user,
        loadingAuth,
        currentPage,
        navigateTo,
        bins,
        vehicles,
        workers,
        routes,
        notifications,
        wasteScans,
        unreadAlertsCount,
        addBin,
        updateBin,
        deleteBin,
        collectBinNow,
        addWasteScan,
        markNotificationRead,
        markAllNotificationsRead,
        loginWithGoogle,
        loginAsDemo,
        logout,
        selectedBinId,
        setSelectedBinId,
        toastMessage,
        showToast,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) throw new Error('useApp must be used within an AppProvider');
  return context;
};
