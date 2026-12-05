// Mock submissions for the admin dashboard until the backend API exists.
// AI fields are null: AI moderation (Groq) is added in a later phase.
export const mockSubmissions = [
  { id: 'SUB-1012', fullName: 'Priya Nair', city: 'Bengaluru', contact: 'priya.n@example.com', story: 'Monsoon evenings call for ginger chai and a good book on the balcony. My #MyChaiBreak is my 15 minutes of calm before dinner chaos.', status: 'pending', submittedAt: '2026-12-04T17:45:00+05:30' },
  { id: 'SUB-1011', fullName: 'Vikram Singh', city: 'Chandigarh', contact: '9876543210', story: 'Truck drivers at the dhaba taught me the right way to drink chai: pour it into the saucer, blow twice, and never rush.', status: 'approved', submittedAt: '2026-12-04T11:20:00+05:30' },
  { id: 'SUB-1010', fullName: 'Sneha Kulkarni', city: 'Mumbai', contact: 'sneha.k@example.com', story: 'Local train, 8:12 fast. A vendor hands me chai through the window at Dadar every single day. We have never exchanged names.', status: 'pending', submittedAt: '2026-12-03T09:05:00+05:30' },
  { id: 'SUB-1009', fullName: 'Rohit Sharma', city: 'Lucknow', contact: 'rohit.s@example.com', story: 'Buy now!!! Click my link for free followers', status: 'rejected', submittedAt: '2026-12-03T08:40:00+05:30' },
  { id: 'SUB-1008', fullName: 'Aisha Khan', city: 'Bhopal', contact: '9123456780', story: 'My dadi makes chai with so much elaichi you can smell it from the street. The whole mohalla knows when it is 5 pm.', status: 'approved', submittedAt: '2026-12-02T18:10:00+05:30' },
  { id: 'SUB-1007', fullName: 'Deepak Menon', city: 'Thiruvananthapuram', contact: 'deepak.m@example.com', story: 'Coding till 2 am, chai number four. My roommate says I run on caffeine. I say I run on kadak chai and stubbornness.', status: 'pending', submittedAt: '2026-12-02T02:15:00+05:30' },
  { id: 'SUB-1006', fullName: 'Harpreet Kaur', city: 'Amritsar', contact: 'harpreet.k@example.com', story: 'After langar seva every Sunday, we volunteers sit together with steel glasses of chai. Tired hands, full hearts.', status: 'approved', submittedAt: '2026-12-01T14:30:00+05:30' },
  { id: 'SUB-1005', fullName: 'Nikhil Joshi', city: 'Ahmedabad', contact: '9988776655', story: 'Proposed to my wife over chai at the same stall where we first met in college. She said yes before the chai went cold.', status: 'pending', submittedAt: '2026-11-30T19:50:00+05:30' },
  { id: 'SUB-1004', fullName: 'Lakshmi Iyer', city: 'Chennai', contact: 'lakshmi.i@example.com', story: 'I am a filter coffee person, but my Punjabi neighbours converted me. Now Sunday mornings are chai and gossip across the wall.', status: 'pending', submittedAt: '2026-11-29T08:00:00+05:30' },
  { id: 'SUB-1003', fullName: 'Sameer Ali', city: 'Srinagar', contact: 'sameer.a@example.com', story: 'Noon chai, pink and salty, in a samovar on a snowy afternoon. That is how Kashmir says welcome.', status: 'approved', submittedAt: '2026-11-28T15:25:00+05:30' },
  { id: 'SUB-1002', fullName: 'Test User', city: 'Test', contact: 'test@example.com', story: 'test test test test test test', status: 'rejected', submittedAt: '2026-11-27T10:00:00+05:30' },
  { id: 'SUB-1001', fullName: 'Ritika Bose', city: 'Guwahati', contact: 'ritika.b@example.com', story: 'Fresh Assam leaves, straight from my uncle\'s garden. Nothing in a city cafe has ever tasted this honest.', status: 'pending', submittedAt: '2026-11-26T16:40:00+05:30' },
].map((submission) => ({
  ...submission,
  // Placeholders filled in by the AI moderation phase.
  aiDecision: null, // 'approve' | 'reject' | 'review'
  aiScore: null, // 0-100 quality / relevance score
  aiReason: null, // short explanation from the model
}));
