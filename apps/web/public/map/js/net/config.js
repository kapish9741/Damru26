// the Supabase project the multiplayer campus runs on
export const SUPABASE_URL = 'https://ewijfouttiyrtpcyniwz.supabase.co';
export const SUPABASE_KEY = 'sb_publishable_szLjePptzfG0wsyDNqiBDw_idd5kxNr';

// optional TURN server for players whose network blocks direct links (common on mobile data).
// without one those players go through supabase, slowly. e.g. a free metered.ca account:
// [{ urls: 'turn:global.relay.metered.ca:80', username: '...', credential: '...' },
//  { urls: 'turns:global.relay.metered.ca:443?transport=tcp', username: '...', credential: '...' }]
export const TURN = [];
