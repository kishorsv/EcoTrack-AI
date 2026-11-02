export type WasteType =
  | 'Organic'
  | 'Recycling'
  | 'General'
  | 'Hazardous'
  | 'E-Waste'
  | 'Paper'
  | 'Glass'
  | 'Metal'
  | 'Mixed Waste';

export type BinStatus = 'normal' | 'warning' | 'critical' | 'maintenance' | 'offline';

export type ZoneName =
  | 'Downtown Commercial'
  | 'Residential North'
  | 'Tech Innovation Park'
  | 'Harbor Promenade'
  | 'Suburban District';

export interface SmartBin {
  id: string;
  code: string;
  name: string;
  location: string;
  zone: ZoneName;
  cityId?: string;
  latitude: number;
  longitude: number;
  wasteType: WasteType;
  fillLevel: number; // 0 - 100%
  capacityLiters: number;
  batteryLevel: number; // 0 - 100%
  temperature: number; // Celsius
  status: BinStatus;
  lastCollection: string;
  sensorId: string;
  historicalFills?: number[];
  updatedAt: string;
}

export type VehicleStatus = 'active' | 'idle' | 'maintenance' | 'returning';

export interface Vehicle {
  id: string;
  plate: string;
  model: string;
  type: 'Electric Heavy Hauler' | 'Hybrid Compactor' | 'Autonomous EcoPod' | 'Rapid Response Van';
  capacityTons: number;
  currentLoad: number; // Tons
  batteryOrFuel: number; // %
  status: VehicleStatus;
  assignedDriver: string;
  currentRoute: string;
  speedKmh: number;
  co2SavedKg: number;
  cityId?: string;
  updatedAt: string;
}

export interface Worker {
  id: string;
  name: string;
  role: 'Fleet Specialist' | 'Route Supervisor' | 'Depot Mechanic' | 'Environmental Tech' | 'Driver';
  phone: string;
  status: 'on_duty' | 'on_route' | 'break' | 'off_duty';
  assignedVehicle: string;
  shift: string;
  efficiencyRating: number; // 0 - 10
  tasksCompleted: number;
  cityId?: string;
  avatarUrl?: string;
}

export interface CollectionTask {
  id: string;
  binId: string;
  binCode: string;
  priority: 'low' | 'medium' | 'high' | 'critical';
  status: 'pending' | 'in_progress' | 'completed' | 'cancelled';
  assignedTo: string;
  assignedVehicle: string;
  scheduledTime: string;
  completedAt?: string;
  location: string;
  wasteType: WasteType;
  notes?: string;
}

export interface RouteStop {
  id: string;
  binId: string;
  binCode: string;
  order: number;
  address: string;
  fillLevel: number;
  status: 'pending' | 'collected' | 'skipped';
  estimatedArrival: string;
}

export interface OptimizedRoute {
  id: string;
  name: string;
  zone: ZoneName;
  vehicleId: string;
  vehicleName: string;
  driverName: string;
  status: 'planned' | 'in_transit' | 'completed';
  distanceKm: number;
  estimatedMinutes: number;
  stopsCount: number;
  stops: RouteStop[];
  co2SavingsKg: number;
  cityId?: string;
  startedAt?: string;
  completedAt?: string;
}

export interface SystemNotification {
  id: string;
  type: 'overflow' | 'sensor_anomaly' | 'battery_low' | 'maintenance' | 'system';
  severity: 'info' | 'warning' | 'critical';
  title: string;
  message: string;
  targetId?: string;
  read: boolean;
  createdAt: string;
}

export interface WasteScanResult {
  id?: string;
  category: string;
  confidence: number;
  itemDetected: string;
  recyclability: string;
  segregationBin: string;
  carbonSavedKg: number;
  contaminationRisk: 'Low' | 'Medium' | 'High' | 'Critical';
  instructions: string[];
  materialComposition?: string;
  hazardousWarning?: string | null;
  isMixedWaste?: boolean;
  imageUrl?: string;
  timestamp: string;
  cityId?: string;
}

export type UserRole =
  | 'Super Admin'
  | 'City Admin'
  | 'Operations Manager'
  | 'Supervisor'
  | 'Driver'
  | 'Citizen';

export interface UserProfile {
  uid: string;
  email: string | null;
  displayName: string | null;
  photoURL: string | null;
  role: UserRole;
  organization: string;
  cityId: string;
  points?: number;
  isDemo?: boolean;
}

export interface City {
  id: string;
  name: string;
  country: string;
  region: string;
  population: string;
  activeBins: number;
  cleanlinessScore: number;
  diversionRate: number;
  co2SavedAnnualTons: number;
  status: 'optimal' | 'moderate' | 'action_needed';
}

export type ComplaintStatus =
  | 'Submitted'
  | 'Acknowledged'
  | 'Assigned'
  | 'In Progress'
  | 'Resolved'
  | 'Rejected';

export interface CitizenComplaint {
  id: string;
  citizenId: string;
  citizenName: string;
  binId?: string;
  binCode?: string;
  title: string;
  description: string;
  location: string;
  category: 'Overflowing Bin' | 'Illegal Dumping' | 'Damaged Sensor' | 'Hazardous Waste' | 'Missed Collection';
  status: ComplaintStatus;
  imageUrl?: string;
  cityId: string;
  createdAt: string;
  updatedAt: string;
  pointsAwarded?: number;
  adminNotes?: string;
}

export interface EmergencyAlert {
  id: string;
  title: string;
  category:
    | 'critical_overflow'
    | 'sensor_malfunction'
    | 'vehicle_breakdown'
    | 'missed_collection'
    | 'hazardous_waste'
    | 'environmental_incident';
  severity: 'critical' | 'high' | 'medium' | 'low';
  location: string;
  cityId: string;
  timestamp: string;
  status: 'active' | 'acknowledged' | 'resolved';
  assignedPersonnel?: string;
  incidentNotes?: string;
}

export interface OverflowPrediction {
  binId: string;
  binCode: string;
  location: string;
  currentFill: number;
  hoursUntilFull: number;
  predictedTime: string;
  riskLevel: 'Critical' | 'High' | 'Moderate' | 'Low';
  recommendedAction: string;
}

export interface RewardChallenge {
  id: string;
  title: string;
  description: string;
  points: number;
  category: 'Recycling' | 'Reporting' | 'Cleanliness' | 'Community';
  progress: number;
  maxProgress: number;
  completed: boolean;
  expiresIn: string;
  badgeIcon: string;
}

export interface LeaderboardUser {
  rank: number;
  name: string;
  avatar: string;
  points: number;
  complaintsResolved: number;
  scansVerified: number;
  badge: string;
  isCurrentUser?: boolean;
}

export type PageId =
  | 'landing'
  | 'signin'
  | 'signup'
  | 'forgot-password'
  | 'dashboard'
  | 'smart-city'
  | 'waste-lab'
  | 'smart-bins'
  | 'route-planner'
  | 'fleet'
  | 'workers'
  | 'history'
  | 'analytics'
  | 'alerts'
  | 'profile'
  | 'settings'
  | 'predictions'
  | 'citizen-portal'
  | 'emergency-alerts'
  | 'rewards'
  | 'system-health'
  | 'api-integrations';
