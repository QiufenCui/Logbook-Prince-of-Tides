import { SeaServiceEntry, Vessel, User, VesselStatus, WeatherData } from '../types';

const STORAGE_KEYS = {
  ENTRIES: 'srl_entries',
  VESSELS: 'srl_vessels',
  USER: 'srl_user',
  ACTIVE_TRIP: 'srl_active_trip'
};

// --- User Auth ---
export const getCurrentUser = (): User | null => {
  const data = localStorage.getItem(STORAGE_KEYS.USER);
  return data ? JSON.parse(data) : null;
};

export const loginUser = (email: string, name: string): User => {
  const user = { id: email, email, name }; // Simple mock auth
  localStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(user));
  return user;
};

export const logoutUser = () => {
  localStorage.removeItem(STORAGE_KEYS.USER);
};

// --- Vessels ---
export const getVessels = (): Vessel[] => {
  const data = localStorage.getItem(STORAGE_KEYS.VESSELS);
  return data ? JSON.parse(data) : [];
};

export const saveVessel = (vessel: Vessel): Vessel[] => {
  const vessels = getVessels();
  const index = vessels.findIndex(v => v.id === vessel.id);
  let newVessels = index >= 0 ? [...vessels] : [vessel, ...vessels];
  if (index >= 0) newVessels[index] = vessel;
  localStorage.setItem(STORAGE_KEYS.VESSELS, JSON.stringify(newVessels));
  return newVessels;
};

export const deleteVessel = (id: string): Vessel[] => {
  const vessels = getVessels().filter(v => v.id !== id);
  localStorage.setItem(STORAGE_KEYS.VESSELS, JSON.stringify(vessels));
  return vessels;
};

// --- Entries ---
export const getEntries = (): SeaServiceEntry[] => {
  try {
    const data = localStorage.getItem(STORAGE_KEYS.ENTRIES);
    return data ? JSON.parse(data) : [];
  } catch (error) {
    console.error("Error reading entries", error);
    return [];
  }
};

export const saveEntry = (entry: SeaServiceEntry): SeaServiceEntry[] => {
  const entries = getEntries();
  const index = entries.findIndex(e => e.id === entry.id);
  
  let newEntries;
  if (index >= 0) {
    newEntries = [...entries];
    newEntries[index] = entry;
  } else {
    newEntries = [entry, ...entries];
  }
  
  localStorage.setItem(STORAGE_KEYS.ENTRIES, JSON.stringify(newEntries));
  return newEntries;
};

export const deleteEntry = (id: string): SeaServiceEntry[] => {
  const newEntries = getEntries().filter(e => e.id !== id);
  localStorage.setItem(STORAGE_KEYS.ENTRIES, JSON.stringify(newEntries));
  return newEntries;
};

// --- Active Trip Persistence ---
export const getActiveTrip = (): Partial<SeaServiceEntry> | null => {
  const data = localStorage.getItem(STORAGE_KEYS.ACTIVE_TRIP);
  return data ? JSON.parse(data) : null;
};

export const saveActiveTrip = (trip: Partial<SeaServiceEntry> | null) => {
  if (trip) {
    localStorage.setItem(STORAGE_KEYS.ACTIVE_TRIP, JSON.stringify(trip));
  } else {
    localStorage.removeItem(STORAGE_KEYS.ACTIVE_TRIP);
  }
};

export const exportDataToCSV = (entries: SeaServiceEntry[]) => {
  const headers = [
    'Date', 'Vessel', 'Dep Location', 'Arr Location', 'Coordinates',
    'Hours', 'Distance (NM)', 'Course',
    'Wind Speed', 'Wind Dir', 'Sea State', 'Swell (m)', 'Sky', 'Air Temp', 'Water Temp',
    'Engine Start', 'Engine End', 'Fuel %', 'Water %', 'Maintenance Notes',
    'Crew Count', 'Crew Manifest', 'Narrative'
  ];
  
  const rows = entries.map(e => {
    const lb = e.logBook;
    const weather = lb?.weather || e.weather || ({} as WeatherData);
    const vessel = lb?.vesselStatus || ({} as Partial<VesselStatus>);
    const crewString = lb?.crew?.map(c => `${c.name} (${c.role})`).join('; ') || '';

    return [
      e.date,
      `"${e.vesselName}"`,
      `"${lb?.voyage?.departureLocation || e.location || ''}"`,
      `"${lb?.voyage?.arrivalLocation || ''}"`,
      `"${lb?.voyage?.coordinates || ''}"`,
      e.hours.toFixed(2),
      lb?.voyage?.distanceNm || '',
      lb?.voyage?.courseDeg || '',
      weather.windSpeed || '',
      weather.windDirection || '',
      weather.seaState || '',
      weather.swellHeight || '', 
      weather.skyCondition || '',
      weather.airTemp || '',
      weather.waterTemp || '',
      vessel.engineHoursStart || '',
      vessel.engineHoursEnd || '',
      vessel.fuelLevel || '',
      vessel.waterLevel || '',
      `"${(vessel.maintenanceNotes || '').replace(/"/g, '""')}"`,
      lb?.crew?.length || 0,
      `"${crewString}"`,
      `"${(lb?.events || e.voyageDetails || '').replace(/"/g, '""')}"`
    ];
  });

  const csvContent = [headers.join(','), ...rows.map(row => row.join(','))].join('\n');
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.setAttribute('href', url);
  link.setAttribute('download', `logbook_export_${new Date().toISOString().split('T')[0]}.csv`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
};
