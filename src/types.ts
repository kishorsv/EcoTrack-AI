export type WasteType = 'Organic' | 'Recycling' | 'General' | 'Hazardous' | 'E-Waste';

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
  updatedAt: string;
}

export interface Worker {
  id: string;
  name: string;
  role: 'Fleet Specialist' | 'Route Supervisor' | 'Depot Mechanic' | 'Environmental Tech';
  phone: string;
  status: 'on_duty' | 'on_route' | 'break' | 'off_duty';
  assignedVehicle: string;
  shift: string;
  efficiencyRating: number; // 0 - 10
  tasksCompleted: number;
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
  contaminationRisk: 'Low' | 'Medium' | 'High';
  instructions: string[];
  materialComposition?: string;
  imageUrl?: string;
  timestamp: string;
}

export interface UserProfile {
  uid: string;
  email: string | null;
  displayName: string | null;
  photoURL: string | null;
  role: 'admin' | 'dispatcher' | 'operator' | 'viewer';
  organization: string;
  isDemo?: boolean;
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
  | 'settings';
