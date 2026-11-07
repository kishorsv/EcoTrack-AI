import React, { createContext, useContext, useState, useEffect, useRef, ReactNode } from 'react';
import {
  SmartBin,
  Vehicle,
  Worker,
  CollectionTask,
  OptimizedRoute,
  SystemNotification,
  WasteScanResult,
  UserProfile,
  UserRole,
  City,
  CitizenComplaint,
  EmergencyAlert,
  OverflowPrediction,
  RewardChallenge,
  LeaderboardUser,
  PageId,
} from '../types';
import {
  auth,
  db,
  onAuthStateChanged,
  signInWithPopup,
  signOut,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  sendPasswordResetEmail,
  googleProvider,
  INITIAL_BINS,
  INITIAL_VEHICLES,
  INITIAL_WORKERS,
  INITIAL_ROUTES,
  INITIAL_NOTIFICATIONS,
  INITIAL_CITIES,
  INITIAL_COMPLAINTS,
  INITIAL_EMERGENCY_ALERTS,
  INITIAL_PREDICTIONS,
  INITIAL_CHALLENGES,
  INITIAL_LEADERBOARD,
  handleFirestoreError,
  OperationType,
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

  // Multi-City Management (Module 9)
  cities: City[];
  currentCityId: string;
  selectCity: (cityId: string) => void;
  currentCity: City;

  // Role Permissions
  userRole: UserRole;
  switchRole: (role: UserRole) => void;

  // Citizen Portal (Module 4)
  complaints: CitizenComplaint[];
  addComplaint: (complaint: Omit<CitizenComplaint, 'id' | 'createdAt' | 'updatedAt'>) => Promise<void>;
  updateComplaintStatus: (id: string, status: CitizenComplaint['status'], adminNotes?: string) => Promise<void>;

  // Emergency Alert Center (Module 8)
  emergencyAlerts: EmergencyAlert[];
  acknowledgeEmergencyAlert: (id: string) => void;
  resolveEmergencyAlert: (id: string, notes?: string) => void;
  addEmergencyAlert: (alert: Omit<EmergencyAlert, 'id' | 'timestamp' | 'status'>) => void;

  // AI Prediction Center (Module 3)
  predictions: OverflowPrediction[];
  refreshPredictions: () => void;

  // Sustainability Rewards (Module 10)
  challenges: RewardChallenge[];
  claimChallengeReward: (id: string) => void;
  deductPoints: (amount: number, reason?: string) => boolean;
  leaderboard: LeaderboardUser[];
  userPoints: number;

  // EcoBot Chatbot (Module 7)
  isEcoBotOpen: boolean;
  setIsEcoBotOpen: (open: boolean) => void;

  // Smart Bin CRUD
  addBin: (bin: Omit<SmartBin, 'id' | 'updatedAt'>) => Promise<void>;
  updateBin: (id: string, updates: Partial<SmartBin>) => Promise<void>;
  deleteBin: (id: string) => Promise<void>;
  collectBinNow: (id: string) => Promise<void>;
  addWasteScan: (scan: WasteScanResult) => void;
  markNotificationRead: (id: string) => void;
  markAllNotificationsRead: () => void;
  isGoogleSigningIn: boolean;
  loginWithGoogle: () => Promise<void>;
  loginWithEmail: (email: string, pass: string) => Promise<{ success: boolean; error?: string }>;
  registerWithEmail: (email: string, pass: string, name: string, org?: string, role?: UserRole) => Promise<{ success: boolean; error?: string }>;
  resetPassword: (email: string) => Promise<{ success: boolean; error?: string }>;
  loginAsDemo: (role?: UserRole) => void;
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
    return saved
      ? JSON.parse(saved)
      : {
          uid: 'demo-lead-01',
          email: 'operator@ecotrack.ai',
          displayName: 'Alex Greenfield (Lead Dispatcher)',
          photoURL: null,
          role: 'Super Admin' as UserRole,
          organization: 'Metro Urban Cleantech District',
          cityId: 'city-sf',
          points: 1450,
          isDemo: true,
        };
  });
  const [loadingAuth, setLoadingAuth] = useState<boolean>(true);

  // Multi-City Management
  const [cities] = useState<City[]>(INITIAL_CITIES);
  const [currentCityId, setCurrentCityId] = useState<string>(() => {
    return localStorage.getItem('ecotrack_cityId') || 'city-sf';
  });

  const currentCity = cities.find((c) => c.id === currentCityId) || cities[0];

  const selectCity = (cityId: string) => {
    setCurrentCityId(cityId);
    localStorage.setItem('ecotrack_cityId', cityId);
    const matched = cities.find((c) => c.id === cityId);
    showToast(`Switched active command zone to ${matched?.name || cityId}`);
  };

  const userRole: UserRole = user?.role || 'Super Admin';
  const switchRole = (role: UserRole) => {
    if (user) {
      const updated = { ...user, role };
      setUser(updated);
      localStorage.setItem('ecotrack_user', JSON.stringify(updated));
      showToast(`User permission role updated to ${role}`);
    }
  };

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

  // Module 4: Citizen Complaints
  const [complaints, setComplaints] = useState<CitizenComplaint[]>(() => {
    const saved = localStorage.getItem('ecotrack_complaints');
    return saved ? JSON.parse(saved) : INITIAL_COMPLAINTS;
  });

  // Module 8: Emergency Alerts
  const [emergencyAlerts, setEmergencyAlerts] = useState<EmergencyAlert[]>(() => {
    const saved = localStorage.getItem('ecotrack_emergency_alerts');
    return saved ? JSON.parse(saved) : INITIAL_EMERGENCY_ALERTS;
  });

  // Module 3: Predictions
  const [predictions, setPredictions] = useState<OverflowPrediction[]>(INITIAL_PREDICTIONS);

  // Module 10: Rewards & Challenges
  const [challenges, setChallenges] = useState<RewardChallenge[]>(() => {
    const saved = localStorage.getItem('ecotrack_challenges');
    return saved ? JSON.parse(saved) : INITIAL_CHALLENGES;
  });
  const [leaderboard, setLeaderboard] = useState<LeaderboardUser[]>(INITIAL_LEADERBOARD);
  const [userPoints, setUserPoints] = useState<number>(() => {
    return Number(localStorage.getItem('ecotrack_points')) || 1450;
  });

  // Module 7: EcoBot Chatbot state
  const [isEcoBotOpen, setIsEcoBotOpen] = useState(false);

  // Google OAuth debounce & in-flight state
  const [isGoogleSigningIn, setIsGoogleSigningIn] = useState(false);
  const isGoogleSigningInRef = useRef(false);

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
          role: 'Super Admin',
          organization: 'Metro Urban Cleantech District',
          cityId: currentCityId,
          points: userPoints,
          isDemo: false,
        };
        setUser(profile);
        localStorage.setItem('ecotrack_user', JSON.stringify(profile));
      }
      setLoadingAuth(false);
    });

    return () => unsubscribe();
  }, []);

  // Real-time Firestore sync for authenticated users
  useEffect(() => {
    if (!user || user.isDemo) return;

    // 1. Sync Smart Bins
    const unsubBins = onSnapshot(
      collection(db, 'bins'),
      (snapshot) => {
        if (!snapshot.empty) {
          const loadedBins: SmartBin[] = [];
          snapshot.forEach((d) => {
            loadedBins.push({ id: d.id, ...d.data() } as SmartBin);
          });
          setBins(loadedBins);
        }
      },
      (error) => {
        handleFirestoreError(error, OperationType.GET, 'bins');
      }
    );

    // 2. Sync Citizen Complaints
    const unsubComplaints = onSnapshot(
      collection(db, 'citizen_complaints'),
      (snapshot) => {
        if (!snapshot.empty) {
          const loaded: CitizenComplaint[] = [];
          snapshot.forEach((d) => {
            loaded.push({ id: d.id, ...d.data() } as CitizenComplaint);
          });
          setComplaints(loaded);
        }
      },
      (error) => {
        handleFirestoreError(error, OperationType.GET, 'citizen_complaints');
      }
    );

    // 3. Sync Emergency Alerts
    const unsubAlerts = onSnapshot(
      collection(db, 'emergency_alerts'),
      (snapshot) => {
        if (!snapshot.empty) {
          const loaded: EmergencyAlert[] = [];
          snapshot.forEach((d) => {
            loaded.push({ id: d.id, ...d.data() } as EmergencyAlert);
          });
          setEmergencyAlerts(loaded);
        }
      },
      (error) => {
        handleFirestoreError(error, OperationType.GET, 'emergency_alerts');
      }
    );

    return () => {
      unsubBins();
      unsubComplaints();
      unsubAlerts();
    };
  }, [user]);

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

  useEffect(() => {
    localStorage.setItem('ecotrack_complaints', JSON.stringify(complaints));
  }, [complaints]);

  useEffect(() => {
    localStorage.setItem('ecotrack_emergency_alerts', JSON.stringify(emergencyAlerts));
  }, [emergencyAlerts]);

  useEffect(() => {
    localStorage.setItem('ecotrack_challenges', JSON.stringify(challenges));
  }, [challenges]);

  useEffect(() => {
    localStorage.setItem('ecotrack_points', userPoints.toString());
  }, [userPoints]);

  const navigateTo = (page: PageId) => {
    setCurrentPage(page);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const loginWithGoogle = async () => {
    if (isGoogleSigningInRef.current) {
      // Debounce and prevent concurrent duplicate popup requests
      return;
    }

    isGoogleSigningInRef.current = true;
    setIsGoogleSigningIn(true);

    try {
      const res = await signInWithPopup(auth, googleProvider);
      if (res.user) {
        showToast(`Welcome back, ${res.user.displayName || 'Operator'}!`);
        navigateTo('dashboard');
      }
    } catch (err: any) {
      const errorCode = err?.code || '';

      if (errorCode === 'auth/cancelled-popup-request' || errorCode === 'auth/popup-closed-by-user') {
        // Normal user cancellation or popup request debounce — do not log as fatal error
        console.info('Google sign-in popup cancelled or closed.');
        return;
      }

      if (errorCode === 'auth/popup-blocked') {
        console.warn('Google sign-in popup blocked by browser settings.');
        showToast('Google sign-in popup was blocked. Please allow popups or use 1-click Demo access.');
        return;
      }

      if (errorCode === 'auth/unauthorized-domain') {
        console.warn('Firebase Auth: Current domain is not in authorized domains. Falling back to sandbox session.');
        showToast('Authorized domain required for live Google OAuth. Switched to Operator Sandbox.');
        loginAsDemo('Super Admin');
        return;
      }

      console.warn('Google sign-in fallback:', err?.message || err);
      showToast('Sign-in unavailable. Using Operator Sandbox session.');
      loginAsDemo('Super Admin');
    } finally {
      isGoogleSigningInRef.current = false;
      setIsGoogleSigningIn(false);
    }
  };

  const loginWithEmail = async (email: string, pass: string): Promise<{ success: boolean; error?: string }> => {
    try {
      const res = await signInWithEmailAndPassword(auth, email, pass);
      if (res.user) {
        showToast(`Welcome back, ${res.user.displayName || email}!`);
        navigateTo('dashboard');
        return { success: true };
      }
      return { success: false, error: 'User credential not found' };
    } catch (err: any) {
      console.warn('Firebase signInWithEmailAndPassword fallback:', err);
      return { success: false, error: err.message || 'Invalid credentials' };
    }
  };

  const registerWithEmail = async (
    email: string,
    pass: string,
    name: string,
    org?: string,
    role: UserRole = 'Citizen'
  ): Promise<{ success: boolean; error?: string }> => {
    try {
      const res = await createUserWithEmailAndPassword(auth, email, pass);
      if (res.user) {
        const newProfile: UserProfile = {
          uid: res.user.uid,
          email: res.user.email,
          displayName: name,
          photoURL: null,
          role,
          organization: org || 'EcoTrack Metropolitan Alliance',
          cityId: currentCityId,
          points: 500, // Starter bonus
          isDemo: false,
        };
        setUser(newProfile);
        localStorage.setItem('ecotrack_user', JSON.stringify(newProfile));
        try {
          await setDoc(doc(db, 'users', res.user.uid), newProfile);
        } catch (dbErr) {
          console.warn('Could not write user profile doc:', dbErr);
        }
        showToast(`Account successfully registered for ${name}!`);
        navigateTo('dashboard');
        return { success: true };
      }
      return { success: false, error: 'Registration failed' };
    } catch (err: any) {
      console.warn('Firebase createUserWithEmailAndPassword error:', err);
      return { success: false, error: err.message || 'Registration failed' };
    }
  };

  const resetPassword = async (email: string): Promise<{ success: boolean; error?: string }> => {
    try {
      await sendPasswordResetEmail(auth, email);
      showToast(`Password reset link dispatched to ${email}`);
      return { success: true };
    } catch (err: any) {
      console.warn('Password reset error:', err);
      return { success: false, error: err.message || 'Password reset failed' };
    }
  };

  const loginAsDemo = (role: UserRole = 'Super Admin') => {
    const demoProfile: UserProfile = {
      uid: 'demo-operator-01',
      email: 'operator@ecotrack.ai',
      displayName: 'Alex Greenfield (Lead Dispatcher)',
      photoURL: null,
      role,
      organization: 'Central Eco-District Command',
      cityId: currentCityId,
      points: userPoints,
      isDemo: true,
    };
    setUser(demoProfile);
    localStorage.setItem('ecotrack_user', JSON.stringify(demoProfile));
    showToast(`Logged in as ${demoProfile.displayName} (${role})`);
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
      cityId: currentCityId,
      updatedAt: new Date().toISOString(),
      historicalFills: [binData.fillLevel],
    };

    setBins((prev) => [newBin, ...prev]);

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
    // Reward points for scanning
    setUserPoints((p) => p + 25);
    showToast(`AI Classified: ${scan.itemDetected} (+25 Sustainability Points!)`);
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

  // Module 4: Citizen Complaints
  const addComplaint = async (complaintData: Omit<CitizenComplaint, 'id' | 'createdAt' | 'updatedAt'>) => {
    const newId = `cmp-${Date.now().toString().slice(-4)}`;
    const newComplaint: CitizenComplaint = {
      ...complaintData,
      id: newId,
      status: 'Submitted',
      cityId: currentCityId,
      createdAt: new Date().toLocaleDateString() + ' ' + new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      updatedAt: new Date().toLocaleDateString() + ' ' + new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      pointsAwarded: 50,
    };

    setComplaints((prev) => [newComplaint, ...prev]);
    setUserPoints((p) => p + 50);

    if (user && !user.isDemo) {
      try {
        await setDoc(doc(db, 'citizen_complaints', newId), newComplaint);
      } catch (err) {
        handleFirestoreError(err, OperationType.CREATE, 'citizen_complaints');
      }
    }

    // Also trigger an emergency alert if hazardous or major overflow
    if (complaintData.category === 'Hazardous Waste' || complaintData.category === 'Overflowing Bin') {
      const alert: EmergencyAlert = {
        id: `emg-${Date.now().toString().slice(-4)}`,
        title: `Citizen Alert: ${complaintData.title}`,
        category: complaintData.category === 'Hazardous Waste' ? 'hazardous_waste' : 'critical_overflow',
        severity: complaintData.category === 'Hazardous Waste' ? 'high' : 'medium',
        location: complaintData.location,
        cityId: currentCityId,
        timestamp: 'Just now',
        status: 'active',
        incidentNotes: complaintData.description,
      };
      setEmergencyAlerts((prev) => [alert, ...prev]);

      if (user && !user.isDemo) {
        try {
          await setDoc(doc(db, 'emergency_alerts', alert.id), alert);
        } catch (err) {
          handleFirestoreError(err, OperationType.CREATE, 'emergency_alerts');
        }
      }
    }

    showToast('Citizen report submitted! +50 EcoPoints awarded.');
  };

  const updateComplaintStatus = async (id: string, status: CitizenComplaint['status'], adminNotes?: string) => {
    setComplaints((prev) =>
      prev.map((c) =>
        c.id === id
          ? {
              ...c,
              status,
              adminNotes: adminNotes || c.adminNotes,
              updatedAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
            }
          : c
      )
    );

    if (user && !user.isDemo) {
      try {
        await updateDoc(doc(db, 'citizen_complaints', id), {
          status,
          ...(adminNotes ? { adminNotes } : {}),
          updatedAt: new Date().toISOString(),
        });
      } catch (err) {
        handleFirestoreError(err, OperationType.UPDATE, `citizen_complaints/${id}`);
      }
    }

    showToast(`Complaint status updated to: ${status}`);
  };

  // Module 8: Emergency Alerts
  const acknowledgeEmergencyAlert = async (id: string) => {
    setEmergencyAlerts((prev) =>
      prev.map((a) => (a.id === id ? { ...a, status: 'acknowledged' } : a))
    );

    if (user && !user.isDemo) {
      try {
        await updateDoc(doc(db, 'emergency_alerts', id), { status: 'acknowledged' });
      } catch (err) {
        handleFirestoreError(err, OperationType.UPDATE, `emergency_alerts/${id}`);
      }
    }

    showToast('Incident acknowledged by command center');
  };

  const resolveEmergencyAlert = async (id: string, notes?: string) => {
    setEmergencyAlerts((prev) =>
      prev.map((a) =>
        a.id === id
          ? {
              ...a,
              status: 'resolved',
              incidentNotes: notes ? `${a.incidentNotes || ''} | Resolved: ${notes}` : a.incidentNotes,
            }
          : a
      )
    );

    if (user && !user.isDemo) {
      try {
        await updateDoc(doc(db, 'emergency_alerts', id), {
          status: 'resolved',
          ...(notes ? { incidentNotes: notes } : {}),
        });
      } catch (err) {
        handleFirestoreError(err, OperationType.UPDATE, `emergency_alerts/${id}`);
      }
    }

    showToast('Incident marked as resolved and closed.');
  };

  const addEmergencyAlert = async (alertData: Omit<EmergencyAlert, 'id' | 'timestamp' | 'status'>) => {
    const alert: EmergencyAlert = {
      ...alertData,
      id: `emg-${Date.now().toString().slice(-4)}`,
      timestamp: 'Just now',
      status: 'active',
      cityId: currentCityId,
    };
    setEmergencyAlerts((prev) => [alert, ...prev]);

    if (user && !user.isDemo) {
      try {
        await setDoc(doc(db, 'emergency_alerts', alert.id), alert);
      } catch (err) {
        handleFirestoreError(err, OperationType.CREATE, 'emergency_alerts');
      }
    }

    showToast(`EMERGENCY ALERT TRIGGERED: ${alert.title}`);
  };

  // Module 3: Predictions
  const refreshPredictions = () => {
    setPredictions((prev) =>
      prev.map((p) => {
        const targetBin = bins.find((b) => b.id === p.binId);
        const fill = targetBin ? targetBin.fillLevel : p.currentFill;
        const hours = fill >= 90 ? 0.3 : fill >= 80 ? 1.4 : fill >= 65 ? 3.8 : 6.5;
        return {
          ...p,
          currentFill: fill,
          hoursUntilFull: hours,
          riskLevel: fill >= 90 ? 'Critical' : fill >= 80 ? 'High' : fill >= 65 ? 'Moderate' : 'Low',
        };
      })
    );
    showToast('AI recalculating predictive fill gradients across all sectors');
  };

  // Module 10: Rewards
  const claimChallengeReward = (id: string) => {
    const challenge = challenges.find((c) => c.id === id);
    if (!challenge || challenge.completed) return;

    setChallenges((prev) =>
      prev.map((c) => (c.id === id ? { ...c, completed: true, progress: c.maxProgress } : c))
    );
    setUserPoints((p) => p + challenge.points);
    showToast(`🎉 Challenge Completed! +${challenge.points} Points added to your account!`);
  };

  const deductPoints = (amount: number, reason?: string): boolean => {
    if (userPoints < amount) {
      showToast(`Insufficient EcoPoints balance. Required: ${amount}, Available: ${userPoints}`);
      return false;
    }
    const updated = userPoints - amount;
    setUserPoints(updated);
    localStorage.setItem('ecotrack_points', updated.toString());
    if (reason) {
      showToast(`Redeemed ${amount} points: ${reason}`);
    }
    return true;
  };

  const unreadAlertsCount = notifications.filter((n) => !n.read).length + emergencyAlerts.filter((a) => a.status === 'active').length;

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

        cities,
        currentCityId,
        selectCity,
        currentCity,

        userRole,
        switchRole,

        complaints,
        addComplaint,
        updateComplaintStatus,

        emergencyAlerts,
        acknowledgeEmergencyAlert,
        resolveEmergencyAlert,
        addEmergencyAlert,

        predictions,
        refreshPredictions,

        challenges,
        claimChallengeReward,
        deductPoints,
        leaderboard,
        userPoints,

        isEcoBotOpen,
        setIsEcoBotOpen,

        addBin,
        updateBin,
        deleteBin,
        collectBinNow,
        addWasteScan,
        markNotificationRead,
        markAllNotificationsRead,
        isGoogleSigningIn,
        loginWithGoogle,
        loginWithEmail,
        registerWithEmail,
        resetPassword,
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
