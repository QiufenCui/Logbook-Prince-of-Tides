export type EntryStatus = 'In Progress' | 'Completed' | 'Draft' | 'Pending';

export interface User {
  id: string;
  email: string;
  name: string;
}

export interface Vessel {
  id: string;
  name: string;
  registration: string;
  type: string;
  lengthMeters: number;
  lengthFeet: number;
  imageUrl?: string;
}

export interface CrewMember {
  id: string;
  name: string;
  role: string;
}

export interface VoyageData {
  departureTime: string;
  departureLocation: string;
  arrivalLocation: string;
  coordinates: string;
  distanceNm: string;
  courseDeg: string;
}

export interface VesselStatus {
  engineHoursStart: string;
  engineHoursEnd: string;
  fuelLevel: number; // 0-100
  waterLevel: number; // 0-100
  maintenanceNotes: string;
}

export interface ExtendedWeatherData {
  windSpeed: string; // e.g. "15"
  windDirection: string; // e.g. "NW"
  airTemp: string;
  waterTemp: string;
  seaState: 'Calm' | 'Slight' | 'Choppy' | 'Rough' | 'Very Rough';
  skyCondition: 'Clear' | 'Partly Cloudy' | 'Overcast' | 'Rain' | 'Storm';
  swellHeight: string; // Renamed from waveHeight
}

export type WeatherData = Partial<ExtendedWeatherData>;

export interface PreTripChecklist {
  engineCheck: boolean;
  safetyGear: boolean;
  fuelCheck: boolean;
  electronics: boolean;
  weatherForecast: boolean;
  crewBriefing: boolean;
}

export interface EvidenceFile {
  id: string;
  name: string;
  type: string;
  dateUploaded: string;
}

export interface LogBookData {
  voyage: VoyageData;
  vesselStatus: VesselStatus;
  weather: ExtendedWeatherData;
  crew: CrewMember[];
  events: string; // Narrative/Notes
}

export interface SeaServiceEntry {
  id: string;
  userId: string;
  vesselId: string;
  vesselName: string; 
  
  // Time Tracking
  startTime: string; // ISO String
  endTime?: string; // ISO String
  hours: number; // Calculated
  
  // Legacy / High Level
  date: string;
  location: string; // Kept for backward compatibility (mapped to Dep Location)
  
  // Manual / Legacy Entry
  voyageDetails?: string;
  weather?: WeatherData;

  // Detailed Log
  logBook?: LogBookData;
  
  checklist: PreTripChecklist;
  status: EntryStatus;
  evidence: EvidenceFile[];
  createdAt: string;
}

export type ViewState = 'dashboard' | 'logbook' | 'tracker' | 'vessels' | 'login';

export const TARGET_HOURS = 200;