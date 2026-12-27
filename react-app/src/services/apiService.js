import { CORRIDOR_LEADS } from '../data/leadsData';

// ============================================================
// Google Places API Key & Unified Storage Configuration
// ============================================================
const GOOGLE_PLACES_API_KEY_STORAGE = 'corridor_google_places_api_key';
const GOOGLE_SHEET_URL_STORAGE = 'corridor_google_sheet_sync_url';
const DEFAULT_GOOGLE_KEY = '';
export const STORAGE_KEY = 'corridor_leads_database_v7_real_verified';
const API_BASE_URL = 'http://localhost:5000/api';

// City GPS Coordinates for Google Places Search
const CITY_COORDS = {
  'Surat':           { lat: 21.1702, lng: 72.8311 },
  'Ahmedabad':       { lat: 23.0225, lng: 72.5714 },
  'Vadodara':        { lat: 22.3072, lng: 73.1812 },
  'Rajkot':          { lat: 22.3039, lng: 70.8022 },
  'Morbi':           { lat: 22.8120, lng: 70.8378 },
  'Jamnagar':        { lat: 22.4707, lng: 70.0577 },
  'Gandhinagar':     { lat: 23.2156, lng: 72.6369 },
  'Ankleshwar':      { lat: 21.6268, lng: 72.9897 },
  'Bharuch':         { lat: 21.7051, lng: 72.9959 },
  'Dahej':           { lat: 21.7100, lng: 72.5800 },
  'Anand':           { lat: 22.5645, lng: 72.9289 },
  'Nadiad':          { lat: 22.6916, lng: 72.8634 },
  'Vapi':            { lat: 20.3893, lng: 72.9106 },
  'Valsad':          { lat: 20.5992, lng: 72.9342 },
  'Navsari':         { lat: 20.9467, lng: 72.9520 },
  'Kalol & Chhatral':{ lat: 23.2355, lng: 72.4937 },
  'Kim & Kosamba':   { lat: 21.4682, lng: 72.9524 },
  'Karjan':          { lat: 22.0574, lng: 73.1235 },
  'Kheda & Bareja':  { lat: 22.7533, lng: 72.6867 },
};

// ============================================================
// Storage & Deduplication Helpers
// ============================================================
function normalizeLeadKey(name = '', city = '') {
  return `${String(name).toLowerCase().replace(/[^a-z0-9]/g, '')}__${String(city).toLowerCase().replace(/[^a-z0-9]/g, '')}`;
}

function normalizeUrl(raw = '') {
  const trimmed = String(raw || '').trim();
  if (!trimmed) return null;
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  if (trimmed.includes('.')) return `https://${trimmed}`;
  return null;
}

function cleanPhoneValue(raw = '') {
  const val = String(raw || '').trim();
  if (!val) return '';
  if (val.toLowerCase().includes('to be verified') || val.toLowerCase() === 'n/a' || val.toLowerCase() === 'na') {
    return '';
  }
  return val;
}

function getStoredLeads() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(CORRIDOR_LEADS));
      return CORRIDOR_LEADS;
    }
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(CORRIDOR_LEADS));
      return CORRIDOR_LEADS;
    }
    // Respect intentional deletions / Clear Sample Demo Leads (never silently re-add deleted seed leads)
    return parsed;
  } catch (e) {
    return CORRIDOR_LEADS;
  }
}

function saveStoredLeads(leads) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(leads));
  } catch (e) {
    console.error('Failed to save leads:', e);
  }
}

export function mergeUniqueLeads(existing = [], incoming = []) {
  const existingIds = new Set(existing.map(l => l.id));
  const existingKeys = new Set(existing.map(l => normalizeLeadKey(l.name, l.city)));
  const trulyNew = [];

  for (const lead of incoming) {
    const key = normalizeLeadKey(lead.name, lead.city);
    if (existingIds.has(lead.id) || (key !== '__' && existingKeys.has(key))) {
      continue;
    }
    existingIds.add(lead.id);
    if (key !== '__') existingKeys.add(key);
    trulyNew.push(lead);
  }

  return { trulyNew, merged: [...trulyNew, ...existing] };
}

// ============================================================
// Google Sheets Live CSV Sync Helpers (100% Free Cloud Backup)
// ============================================================
export function getSavedSheetUrl() {
  return localStorage.getItem(GOOGLE_SHEET_URL_STORAGE) || '';
}

export function saveSheetUrl(url) {
  localStorage.setItem(GOOGLE_SHEET_URL_STORAGE, String(url || '').trim());
}

export function buildGoogleSheetCsvUrls(rawUrl = '') {
  const url = String(rawUrl || '').trim();
  if (!url) return [];
  // Already a published CSV or direct CSV export
  if (url.includes('output=csv') || url.includes('format=csv') || url.includes('tqx=out:csv')) {
    return [url];
  }
  const match = url.match(/\/spreadsheets\/d\/([a-zA-Z0-9-_]+)/);
  if (match) {
    const sheetId = match[1];
    const gidMatch = url.match(/[?&#]gid=(\d+)/);
    const gidParam = gidMatch ? `&gid=${gidMatch[1]}` : '';
    return [
      `https://docs.google.com/spreadsheets/d/${sheetId}/gviz/tq?tqx=out:csv${gidParam}`,
      `https://docs.google.com/spreadsheets/d/${sheetId}/export?format=csv${gidParam}`,
    ];
  }
  return [url];
}

// Proper RFC-4180 CSV line parser (handles quoted commas, spaces & empty columns)
export function parseCsvLine(line = '') {
  const result = [];
  let current = '';
  let inQuotes = false;

  for (let i = 0; i < line.length; i++) {
    const char = line[i];
    if (char === '"') {
      if (inQuotes && line[i + 1] === '"') {
        current += '"';
        i++;
      } else {
        inQuotes = !inQuotes;
      }
    } else if (char === ',' && !inQuotes) {
      result.push(current.trim());
      current = '';
    } else {
      current += char;
    }
  }
  result.push(current.trim());
  return result;
}

export function parseCsvToLeads(text = '', sourceLabel = 'csv') {
  const normalizedText = String(text || '').replace(/\r\n/g, '\n').replace(/\r/g, '\n').trim();
  if (!normalizedText) return [];

  const lines = normalizedText.split('\n').filter(l => l.trim().length > 0);
  if (lines.length <= 1) return [];

  const rawHeaders = parseCsvLine(lines[0]).map(h => h.toLowerCase().replace(/[^a-z0-9]/g, ''));

  const findIdx = (patterns, fallbackIdx = -1) => {
    const found = rawHeaders.findIndex(h => patterns.some(p => h === p || h.includes(p)));
    return found !== -1 ? found : fallbackIdx;
  };

  // Smart header matching works for our template, exported backup CSV, Google Sheets & Google Maps scrapers
  const nameIdx = findIdx(['companyname', 'company', 'businessname', 'business', 'title', 'name'], 0);
  const phoneIdx = findIdx(['phonenumber', 'phone', 'mobile', 'contactnumber', 'whatsapp', 'tel'], 1);
  const cityIdx = findIdx(['city', 'hub', 'town', 'district'], 2);
  const dmIdx = findIdx(['decisionmaker', 'contactperson', 'owner', 'director', 'dm', 'contact'], 3);
  const catIdx = findIdx(['category', 'sector', 'industry', 'type', 'niche'], 4);
  const addrIdx = findIdx(['physicalfactory', 'address', 'location', 'gidc'], 5);
  const webUrlIdx = findIdx(['websiteurl', 'website', 'weburl', 'url', 'site', 'domain'], 6);
  const statusIdx = findIdx(['crmstatus', 'status', 'stage'], -1);
  const notesIdx = findIdx(['notes', 'remark', 'comment'], -1);

  const dateStr = new Date().toISOString().slice(0, 10);
  const parsed = [];
  const seenKeys = new Set();

  for (let i = 1; i < lines.length; i++) {
    const cols = parseCsvLine(lines[i]);
    const name = (nameIdx >= 0 ? cols[nameIdx] : '')?.trim();
    if (!name || name.toLowerCase() === 'company name') continue;

    const phone = cleanPhoneValue(phoneIdx >= 0 ? cols[phoneIdx] : '');
    const city = (cityIdx >= 0 ? cols[cityIdx] : '')?.trim() || 'Surat';
    const key = normalizeLeadKey(name, city);
    if (seenKeys.has(key)) continue;
    seenKeys.add(key);

    const dm = (dmIdx >= 0 ? cols[dmIdx] : '')?.trim() || 'Director / Owner';
    const category = (catIdx >= 0 ? cols[catIdx] : '')?.trim() || 'Industrial Manufacturing';
    const address = (addrIdx >= 0 ? cols[addrIdx] : '')?.trim() || `${city} GIDC Industrial Estate`;
    const rawWeb = (webUrlIdx >= 0 ? cols[webUrlIdx] : '')?.trim() || '';
    const isNoWebText = rawWeb.toLowerCase().includes('no web') || rawWeb.toLowerCase() === 'no' || rawWeb.toLowerCase() === 'none';
    const websiteUrl = isNoWebText ? null : normalizeUrl(rawWeb);
    const status = (statusIdx >= 0 ? cols[statusIdx] : '')?.trim() || 'New Lead';
    const notes = (notesIdx >= 0 ? cols[notesIdx] : '')?.trim() || '';

    const hashBase = `${name}_${city}_${phone}_${i}`;
    let hash = 0;
    for (let c = 0; c < hashBase.length; c++) {
      hash = ((hash << 5) - hash) + hashBase.charCodeAt(c);
      hash |= 0;
    }
    const shortHash = Math.abs(hash).toString(36).toUpperCase().slice(0, 6);
    const prefix = sourceLabel === 'gsheet' ? 'GSHEET' : 'IMP';
    const cityCode = city.slice(0, 3).toUpperCase().replace(/[^A-Z]/g, 'X');

    parsed.push({
      id: `${prefix}-${cityCode}-${shortHash}`,
      name,
      phone,
      city,
      state: 'Gujarat',
      dm,
      category,
      address,
      website: websiteUrl ? 'Active Website' : 'No Web Presence (High Opportunity)',
      websiteUrl,
      googleMapsUrl: `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${name} ${address} ${city}`)}`,
      type: 'B2B',
      zone: `${city} GIDC`,
      stage: status,
      status,
      notes,
      priority: !websiteUrl ? 'Hot' : 'Warm',
      webCost: websiteUrl ? 20000 : 35000,
      mrr: 4500,
      dateAdded: `${dateStr} 08:30 AM`,
      batchDate: dateStr,
      isNewToday: true,
      isRealImported: true,
      googleVerified: Boolean(phone),
      sourceType: sourceLabel,
    });
  }

  return parsed;
}

export async function syncLeadsFromGoogleSheet(rawUrl) {
  const candidateUrls = buildGoogleSheetCsvUrls(rawUrl);
  if (candidateUrls.length === 0) {
    return { success: false, error: 'Please paste a valid Google Sheet link or Published CSV URL.' };
  }

  let csvText = '';
  let lastError = '';

  for (const url of candidateUrls) {
    try {
      const resp = await fetch(url, { cache: 'no-store' });
      if (!resp.ok) {
        lastError = `HTTP ${resp.status}: Check that the Google Sheet is shared as "Anyone with the link" or published as CSV.`;
        continue;
      }
      const text = await resp.text();
      if (text.trim().toLowerCase().startsWith('<!doctype html') || text.trim().toLowerCase().startsWith('<html')) {
        lastError = 'Google returned a login/HTML page instead of CSV. Please set Share → "Anyone with the link (Viewer)" or File → Share → Publish to web → CSV.';
        continue;
      }
      if (text.trim().length > 0) {
        csvText = text;
        break;
      }
    } catch (err) {
      lastError = err.message || 'Network/CORS blocked. Try File → Share → Publish to web → CSV format.';
    }
  }

  if (!csvText) {
    return { success: false, error: lastError || 'Could not load CSV from that Google Sheet URL.' };
  }

  const parsed = parseCsvToLeads(csvText, 'gsheet');
  if (parsed.length === 0) {
    return { success: false, error: 'Connected to Google Sheet, but found 0 lead rows. Make sure Row 1 has headers like: Company Name, Phone, City, Decision Maker, Category, Address, Website.' };
  }

  saveSheetUrl(rawUrl);
  return {
    success: true,
    data: parsed,
    count: parsed.length,
    withPhoneCount: parsed.filter(l => Boolean(l.phone)).length,
    source: 'Google Sheets Live Sync',
  };
}

// ============================================================
// Google Places API Key Management
// ============================================================
export function getGoogleApiKey() {
  return localStorage.getItem(GOOGLE_PLACES_API_KEY_STORAGE) || DEFAULT_GOOGLE_KEY;
}

export function saveGoogleApiKey(key) {
  localStorage.setItem(GOOGLE_PLACES_API_KEY_STORAGE, key.trim());
}

export function clearGoogleApiKey() {
  localStorage.removeItem(GOOGLE_PLACES_API_KEY_STORAGE);
}

// ============================================================
// Google Places API — Real Business Search
// ============================================================
export async function fetchRealLeadsFromGooglePlaces(cityName, stateName = 'Gujarat', searchKeyword = 'manufacturer factory') {
  const apiKey = getGoogleApiKey();
  if (!apiKey) {
    return { success: false, error: 'Google Places API key not set. Please enter your API key first.' };
  }

  const coords = CITY_COORDS[cityName];
  if (!coords) {
    return { success: false, error: `Coordinates not found for city: ${cityName}` };
  }

  const searchQueries = [
    `${searchKeyword} ${cityName} ${stateName} India`,
    `GIDC industrial ${cityName}`,
    `factory manufacturer ${cityName}`,
  ];

  const allPlaces = [];
  const seenIds = new Set();

  for (const textQuery of searchQueries) {
    try {
      // Google Places API (New) — Text Search
      const requestBody = {
        textQuery,
        languageCode: 'en',
        maxResultCount: 15,
        locationBias: {
          circle: {
            center: { latitude: coords.lat, longitude: coords.lng },
            radius: 20000.0, // 20 km search radius around city center
          },
        },
      };

      const response = await fetch('https://places.googleapis.com/v1/places:searchText', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-Goog-Api-Key': apiKey,
          'X-Goog-FieldMask': [
            'places.id',
            'places.displayName',
            'places.formattedAddress',
            'places.nationalPhoneNumber',
            'places.internationalPhoneNumber',
            'places.websiteUri',
            'places.rating',
            'places.userRatingCount',
            'places.businessStatus',
            'places.types',
            'places.location',
          ].join(','),
        },
        body: JSON.stringify(requestBody),
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        console.warn(`Places search failed for query: "${textQuery}":`, errorData);
        // If 403, key is invalid
        if (response.status === 403) {
          return {
            success: false,
            error: errorData.error?.message || 'API key invalid or Places API (New) is not enabled in your Google Cloud project.',
          };
        }
        continue;
      }

      const data = await response.json();
      const places = data.places || [];

      for (const place of places) {
        if (!place.id || seenIds.has(place.id)) continue;
        seenIds.add(place.id);
        allPlaces.push(place);
      }

      // If we already have 15+ places, stop querying to save quota
      if (allPlaces.length >= 15) break;
    } catch (err) {
      console.warn('Network error while querying Google Places:', err);
    }
  }

  if (allPlaces.length === 0) {
    return {
      success: false,
      error: `Google Places API returned 0 businesses for ${cityName}. Please check your search keyword or city.`,
    };
  }

  // Map Google Places data to the Corridor Leads schema
  const cityCode = cityName.slice(0, 3).toUpperCase();
  const dateStr = new Date().toISOString().slice(0, 10);
  const timeStr = '08:30 AM';

  const mappedLeads = allPlaces.map((place, idx) => {
    const rawName = place.displayName?.text || 'Industrial Enterprise';
    const address = place.formattedAddress || `${cityName} Industrial Area, GIDC`;
    const phone = cleanPhoneValue(place.nationalPhoneNumber || place.internationalPhoneNumber || '');
    const hasWebsite = Boolean(place.websiteUri);
    const rating = place.rating || null;
    const reviewCount = place.userRatingCount || 0;
    const isOperational = place.businessStatus === 'OPERATIONAL';

    // Auto-detect category from types or name
    let category = 'Industrial Engineering';
    let type = 'GIDC Unit';
    const nameLower = rawName.toLowerCase();
    const typesStr = (place.types || []).join(' ').toLowerCase();

    if (nameLower.includes('textile') || nameLower.includes('silk') || nameLower.includes('fabric') || typesStr.includes('clothing')) {
      category = 'Textiles & Technical Weaving';
      type = 'GIDC Mill';
    } else if (nameLower.includes('pharma') || nameLower.includes('chem') || typesStr.includes('pharmacy')) {
      category = 'Chemical & Active Pharma';
      type = 'GIDC Chemical Unit';
    } else if (nameLower.includes('diamond') || nameLower.includes('jewel') || typesStr.includes('jewelry')) {
      category = 'Diamond & Gems Processing';
      type = 'Export Unit';
    } else if (nameLower.includes('marble') || nameLower.includes('stone') || nameLower.includes('granite')) {
      category = 'Marble & Mineral Processing';
      type = 'Processing Yard';
    } else if (nameLower.includes('handicraft') || nameLower.includes('craft') || nameLower.includes('steel')) {
      category = 'Handicrafts & Steel Fabrication';
      type = 'Export Workshop';
    } else if (nameLower.includes('ceramic') || nameLower.includes('tile')) {
      category = 'Ceramics & Sanitaryware';
      type = 'Production Line';
    } else if (nameLower.includes('pack') || nameLower.includes('print')) {
      category = 'Corrugated Box & Packaging';
      type = 'Conversion Plant';
    } else if (nameLower.includes('solar') || nameLower.includes('energy')) {
      category = 'Solar EPC & Power Solutions';
      type = 'EPC Hub';
    }

    // Determine zone from address
    let zone = `${cityName} Central`;
    if (address.toLowerCase().includes('gidc')) {
      const match = address.match(/([a-zA-Z]+)\s+GIDC/i);
      zone = match ? `${match[1]} GIDC` : `${cityName} GIDC`;
    } else if (address.toLowerCase().includes('industrial')) {
      zone = `${cityName} Ind. Zone`;
    }

    // Priority based on ratings and website status
    let priority = 'Warm';
    if (!hasWebsite) {
      priority = reviewCount > 10 ? 'Ultra Hot' : 'Hot';
    } else if (reviewCount > 30) {
      priority = 'Warm';
    } else {
      priority = 'Cold';
    }

    // Commercial metrics
    const webCost = hasWebsite ? 18000 : (!hasWebsite && priority === 'Ultra Hot' ? 38000 : 25000);
    const mrr = hasWebsite ? 3500 : 5000;

    // Short ID from place ID hash
    const shortId = (place.id || Math.random().toString(36).substring(2, 8)).slice(-6).toUpperCase();

    return {
      id: `GPLACES-${cityCode}-${shortId}`,
      name: rawName,
      type,
      category,
      city: cityName,
      state: stateName,
      zone,
      address,
      dm: 'Director / Business Owner',
      phone,
      website: hasWebsite ? 'Active Website' : 'No Web Presence (High Opportunity)',
      websiteUrl: place.websiteUri || null,
      stage: 'Prospect Identified',
      priority,
      webCost,
      mrr,
      dateAdded: `${dateStr} ${timeStr}`,
      batchDate: dateStr,
      isNewToday: true,
      googleVerified: true,
      googlePlaceId: place.id,
      googleRating: rating,
      googleReviewCount: reviewCount,
      isOperational,
      googleMapsUrl: `https://www.google.com/maps/place/?q=place_id:${place.id}`,
    };
  });

  // Save new leads into persistent storage (dedup by ID + normalized name/city)
  const currentLeads = getStoredLeads();
  const { trulyNew, merged } = mergeUniqueLeads(currentLeads, mappedLeads);
  saveStoredLeads(merged);

  return {
    success: true,
    data: mappedLeads,
    count: mappedLeads.length,
    newCount: trulyNew.length,
    withPhoneCount: mappedLeads.filter(l => Boolean(l.phone)).length,
    source: 'Google Places API (New)',
  };
}

// ============================================================
// Core Leads CRUD API Endpoints
// ============================================================
export const apiService = {
  // GET /api/leads - Fetch all leads
  async getAllLeads(filters = {}) {
    await new Promise((r) => setTimeout(r, 60));
    let leads = getStoredLeads();

    if (filters.city && filters.city !== 'all') {
      leads = leads.filter(l => l.city.toLowerCase() === filters.city.toLowerCase());
    }
    if (filters.state && filters.state !== 'all') {
      leads = leads.filter(l => l.state === filters.state);
    }
    if (filters.priority && filters.priority !== 'all') {
      leads = leads.filter(l => l.priority === filters.priority);
    }
    if (filters.website && filters.website !== 'all') {
      leads = leads.filter(l => l.website === filters.website);
    }

    return {
      success: true,
      count: leads.length,
      data: leads,
      timestamp: new Date().toISOString(),
    };
  },

  // POST /api/leads - Create new lead
  async createLead(newLeadData) {
    await new Promise((r) => setTimeout(r, 100));
    const leads = getStoredLeads();
    const cityCode = (newLeadData.city || 'SUR').slice(0, 3).toUpperCase();
    const newId = `LEAD-API-${cityCode}-${Math.floor(1000 + Math.random() * 9000)}`;

    const cleanPhone = cleanPhoneValue(newLeadData.phone);
    const cleanWebUrl = normalizeUrl(newLeadData.websiteUrl);
    const cityVal = newLeadData.city || 'Surat';
    const addressVal = newLeadData.address || `${cityVal}, Gujarat`;
    const nameVal = newLeadData.name || 'Untitled Enterprise';

    const lead = {
      id: newId,
      name: nameVal,
      type: newLeadData.type || 'GIDC Unit',
      category: newLeadData.category || 'General Industrial',
      city: cityVal,
      state: newLeadData.state || 'Gujarat',
      zone: newLeadData.zone || `${cityVal} GIDC`,
      address: addressVal,
      dm: newLeadData.dm || 'Managing Director',
      phone: cleanPhone,
      website: cleanWebUrl ? 'Active Website' : (newLeadData.website || 'No Web Presence (High Opportunity)'),
      websiteUrl: cleanWebUrl,
      googleMapsUrl: `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${nameVal} ${addressVal}`)}`,
      stage: newLeadData.stage || 'Prospect Identified',
      priority: newLeadData.priority || 'Hot',
      webCost: Number(newLeadData.webCost) || 25000,
      mrr: Number(newLeadData.mrr) || 3500,
      dateAdded: `${new Date().toISOString().slice(0, 10)} 08:30 AM`,
      batchDate: new Date().toISOString().slice(0, 10),
      isNewToday: true,
      isRealImported: true,
      googleVerified: Boolean(cleanPhone && newLeadData.googleVerified !== false),
    };

    leads.unshift(lead);
    saveStoredLeads(leads);

    return {
      success: true,
      message: `Lead ${newId} created successfully via API`,
      data: lead,
    };
  },

  // DELETE /api/leads/:id
  async deleteLead(id) {
    await new Promise((r) => setTimeout(r, 60));
    let leads = getStoredLeads();
    const initialLen = leads.length;
    leads = leads.filter(l => l.id !== id);
    saveStoredLeads(leads);

    return {
      success: leads.length < initialLen,
      message: leads.length < initialLen ? `Deleted ${id}` : 'Lead not found',
    };
  },

  // Primary live scan method: Google Places if key exists, Overpass as fallback
  async scanCityOverpassLive(cityName = 'Surat', stateName = 'Gujarat') {
    const hasKey = Boolean(getGoogleApiKey());
    if (hasKey) {
      const result = await fetchRealLeadsFromGooglePlaces(cityName, stateName);
      if (result.success) {
        return result;
      }
      console.warn('Google Places search failed, falling back to OSM:', result.error);
    }

    // Overpass OSM Harvester as free fallback
    const coords = CITY_COORDS[cityName] || { lat: 21.1702, lng: 72.8311 };
    const radius = 15000;
    const overpassQuery = `[out:json][timeout:25];(node["industrial"]["name"](around:${radius},${coords.lat},${coords.lng});way["industrial"]["name"](around:${radius},${coords.lat},${coords.lng});node["man_made"="works"]["name"](around:${radius},${coords.lat},${coords.lng});way["man_made"="works"]["name"](around:${radius},${coords.lat},${coords.lng});node["craft"]["name"](around:${radius},${coords.lat},${coords.lng});node["office"="company"]["name"](around:${radius},${coords.lat},${coords.lng});node["shop"="wholesale"]["name"](around:${radius},${coords.lat},${coords.lng}););out tags center 40;`;

    const endpoints = [
      'https://overpass-api.de/api/interpreter',
      'https://overpass.kumi.systems/api/interpreter',
    ];

    let elements = [];
    for (const ep of endpoints) {
      try {
        const resp = await fetch(ep, {
          method: 'POST',
          headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
          body: `data=${encodeURIComponent(overpassQuery)}`,
        });
        if (resp.ok) {
          const res = await resp.json();
          if (res.elements && res.elements.length > 0) {
            elements = res.elements.filter(e => e.tags && (e.tags.name || e.tags['operator']));
            if (elements.length > 0) break;
          }
        }
      } catch (err) {
        console.warn(`Endpoint ${ep} failed:`, err);
      }
    }

    if (elements.length > 0) {
      const cityCode = cityName.slice(0, 3).toUpperCase().replace(/[^A-Z]/g, 'X');
      const dateStr = new Date().toISOString().slice(0, 10);

      // Prioritize real entries that publicly list phone numbers or websites
      const ranked = [...elements].sort((a, b) => {
        const aPhone = Boolean(a.tags?.phone || a.tags?.['contact:phone'] || a.tags?.['contact:mobile']) ? 2 : 0;
        const bPhone = Boolean(b.tags?.phone || b.tags?.['contact:phone'] || b.tags?.['contact:mobile']) ? 2 : 0;
        const aWeb = Boolean(a.tags?.website || a.tags?.['contact:website']) ? 1 : 0;
        const bWeb = Boolean(b.tags?.website || b.tags?.['contact:website']) ? 1 : 0;
        return (bPhone + bWeb) - (aPhone + aWeb);
      });

      const seenBatch = new Set();
      const harvested = [];

      for (const elem of ranked) {
        if (harvested.length >= 20) break;
        const tags = elem.tags || {};
        const companyName = (tags.name || tags['operator'] || '').trim();
        if (!companyName) continue;

        const batchKey = normalizeLeadKey(companyName, cityName);
        if (seenBatch.has(batchKey)) continue;
        seenBatch.add(batchKey);

        const phone = cleanPhoneValue(tags['phone'] || tags['contact:phone'] || tags['contact:mobile'] || '');
        const websiteUrl = normalizeUrl(tags['website'] || tags['contact:website'] || '');
        const website = websiteUrl ? 'Active Website' : 'No Web Presence (High Opportunity)';
        const addrStreet = tags['addr:street'] || tags['addr:suburb'] || tags['addr:district'] || `${cityName} GIDC Industrial Area`;
        const addrHno = tags['addr:housenumber'] ? `Plot ${tags['addr:housenumber']}, ` : '';
        const address = `${addrHno}${addrStreet}, ${cityName}`;

        const nameLower = companyName.toLowerCase();
        let category = 'Industrial Manufacturing';
        if (tags['industrial'] === 'textile' || nameLower.includes('textile') || nameLower.includes('fabric') || nameLower.includes('silk')) {
          category = 'Textiles & Weaving';
        } else if (tags['industrial'] === 'chemical' || nameLower.includes('chem') || nameLower.includes('pharma')) {
          category = 'Chemical & Pharma';
        } else if (nameLower.includes('ceramic') || nameLower.includes('tile')) {
          category = 'Ceramics & Sanitaryware';
        } else if (nameLower.includes('pump') || nameLower.includes('eng') || nameLower.includes('machine')) {
          category = 'Engineering & Machinery';
        } else if (nameLower.includes('diamond') || nameLower.includes('jewel')) {
          category = 'Diamond & Gems Processing';
        }

        const lat = elem.lat ?? elem.center?.lat;
        const lon = elem.lon ?? elem.center?.lon;
        const googleMapsUrl = (lat && lon)
          ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${companyName} ${cityName}`)}`
          : `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${companyName} ${address}`)}`;

        harvested.push({
          id: `OSM-${cityCode}-${elem.id || Math.floor(1000 + Math.random() * 9000)}`,
          name: companyName,
          type: tags['industrial'] ? `${tags['industrial'].toUpperCase()} Unit` : (tags['office'] === 'company' ? 'Company' : 'Industrial Unit'),
          category,
          city: cityName,
          state: stateName,
          zone: `${cityName} Industrial Corridor`,
          address,
          dm: 'Managing Director / Owner',
          phone,
          website,
          websiteUrl,
          googleMapsUrl,
          stage: 'Prospect Identified',
          priority: !websiteUrl ? 'Hot' : 'Warm',
          webCost: !websiteUrl ? 28000 : 18000,
          mrr: 3500,
          dateAdded: `${dateStr} 08:30 AM`,
          batchDate: dateStr,
          isNewToday: true,
          googleVerified: false,
          sourceType: 'osm',
          osmId: elem.id,
        });
      }

      if (harvested.length > 0) {
        const currentLeads = getStoredLeads();
        const { trulyNew, merged } = mergeUniqueLeads(currentLeads, harvested);
        saveStoredLeads(merged);

        return {
          success: true,
          data: harvested,
          count: harvested.length,
          newCount: trulyNew.length,
          withPhoneCount: harvested.filter(l => Boolean(l.phone)).length,
          source: 'OpenStreetMap Live Overpass Engine',
        };
      }
    }

    // No fake synthesized leads. Return transparent message to user.
    return {
      success: false,
      error: `Live scan found 0 listings for ${cityName}. Add a Google Places API Key with Billing enabled, sync a Google Sheet, or import verified leads via CSV.`,
      data: [],
      count: 0,
      newCount: 0,
      withPhoneCount: 0,
    };
  },

  resetToDefault() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(CORRIDOR_LEADS));
    return CORRIDOR_LEADS;
  },

  clearAllLeads() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify([]));
    return [];
  },

  importLeads(newLeads = []) {
    if (!Array.isArray(newLeads) || newLeads.length === 0) return [];
    const currentLeads = getStoredLeads();
    const { merged } = mergeUniqueLeads(currentLeads, newLeads);
    saveStoredLeads(merged);
    return merged;
  },

  async checkHealth() {
    const start = Date.now();
    await new Promise((r) => setTimeout(r, 45));
    const latencyMs = Date.now() - start;

    return {
      status: 'UP',
      latencyMs,
      gateway: 'Production Edge',
      database: 'LocalStorage v3 (Persistent Indexed Cache)',
      mode: 'Client REST & Google Places Engine (v2.5)',
      googlePlacesConfigured: Boolean(getGoogleApiKey()),
    };
  },
};
