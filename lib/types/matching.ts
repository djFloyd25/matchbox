// Types for the Matchbox Matching System

export interface Donor {
  id: string | number;
  age_preference: string[];
  location: string;
  interests: string[];
}

export interface MatchChild {
  id: string | number;
  age: number;
  state_location: string;
  interests: string[];
  status: 'active' | 'inactive' | 'matched';
}

export interface MatchResponse {
  donor_id: string | number;
  child_id: string | number;
  match_percent: number;
  shared_interests?: string[];
  location_match?: boolean;
  reason?: string;
}

export interface MatchRequest {
  donor_id: string | number;
  child_id: string | number;
}
