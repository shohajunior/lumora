CREATE TABLE venues (
  slug TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  city TEXT NOT NULL,
  district TEXT NOT NULL,
  rating REAL NOT NULL,
  review_count INTEGER NOT NULL,
  photo TEXT NOT NULL,
  pro INTEGER NOT NULL DEFAULT 0,
  trust INTEGER NOT NULL,
  reality_gap INTEGER NOT NULL,
  crowd TEXT NOT NULL,
  pool TEXT NOT NULL,
  parking TEXT NOT NULL,
  kitchen TEXT NOT NULL,
  lat REAL NOT NULL,
  lon REAL NOT NULL,
  price_uzs INTEGER NOT NULL,
  summary_json TEXT NOT NULL
);

CREATE TABLE reviews (
  id TEXT PRIMARY KEY,
  venue_slug TEXT NOT NULL,
  rating INTEGER NOT NULL,
  category TEXT NOT NULL,
  summary TEXT NOT NULL,
  day TEXT NOT NULL,
  credibility INTEGER NOT NULL
);

CREATE TABLE bookings (
  id TEXT PRIMARY KEY,
  venue_slug TEXT NOT NULL,
  guest_name TEXT NOT NULL,
  day TEXT NOT NULL,
  party INTEGER NOT NULL,
  status TEXT NOT NULL,
  created_at TEXT NOT NULL
);

CREATE INDEX reviews_venue ON reviews (venue_slug);
CREATE INDEX bookings_venue ON bookings (venue_slug);

INSERT INTO venues (slug, name, city, district, rating, review_count, photo, pro, trust, reality_gap, crowd, pool, parking, kitchen, lat, lon, price_uzs, summary_json) VALUES
  ('charvak-lakeview', 'Charvak Lakeview Resort', 'Bostanliq', 'Charvak', 4.4, 18, '/places/charvak-lakeview.jpg', 0, 86, 12, 'medium', 'open', 'full', 'open', 41.63, 69.95, 850000, '{"praised":["Room matched the listing","Pool was actually open"],"complaints":["Parking fills late morning"],"overall":"Visitors this week say the place matches its photos. Demo data."}'),
  ('shoreline-house', 'Shoreline Family House', 'Bostanliq', 'Charvak', 2.7, 11, '/places/shoreline-house.jpg', 0, 41, 62, 'low', 'closed', 'ok', 'closed', 41.62, 69.97, 600000, '{"praised":["Staff were polite about the closed pool"],"complaints":["Pool closed on Saturday","Room smaller than the ad"],"overall":"Reality Gap is wide: the Instagram pool is not what visitors found this week."}'),
  ('chimgan-pine', 'Chimgan Pine Lodge', 'Bostanliq', 'Chimgan', 3.9, 9, '/places/chimgan-pine.jpg', 0, 74, 18, 'medium', 'open', 'ok', 'open', 41.55, 70.00, 700000, '{"praised":["Room matched the listing","Pool was actually open"],"complaints":["Parking fills late morning"],"overall":"Visitors this week say the place matches its photos. Demo data."}'),
  ('amirsoy-slope', 'Amirsoy Slope Stay', 'Bostanliq', 'Amirsoy', 4.1, 14, '/places/amirsoy-slope.jpg', 1, 81, 9, 'high', 'open', 'full', 'open', 41.50, 69.97, 1200000, '{"praised":["Room matched the listing","Pool was actually open"],"complaints":["Parking fills late morning"],"overall":"Visitors this week say the place matches its photos. Demo data."}'),
  ('beldersay-view', 'Beldersay View', 'Bostanliq', 'Beldersay', 3.5, 7, '/places/beldersay-view.jpg', 0, 68, 22, 'low', 'open', 'ok', 'open', 41.48, 69.96, 650000, '{"praised":["Room matched the listing","Pool was actually open"],"complaints":["Parking fills late morning"],"overall":"Visitors this week say the place matches its photos. Demo data."}'),
  ('bogustan-orchard', 'Bogustan Orchard House', 'Bostanliq', 'Bogustan', 3.7, 8, '/places/bogustan-orchard.jpg', 0, 72, 15, 'low', 'open', 'ok', 'open', 41.58, 69.88, 500000, '{"praised":["Room matched the listing","Pool was actually open"],"complaints":["Parking fills late morning"],"overall":"Visitors this week say the place matches its photos. Demo data."}');

INSERT INTO reviews (id, venue_slug, rating, category, summary, day, credibility) VALUES
  ('rev-charvak-1', 'charvak-lakeview', 5, 'pool', 'Pool open, room matched the photos.', '2026-12-12', 88),
  ('rev-shoreline-1', 'shoreline-house', 2, 'pool', 'Pool reported closed by visitors on Sat 12 Dec.', '2026-12-12', 91),
  ('rev-chimgan-1', 'chimgan-pine', 5, 'pool', 'Pool open, room matched the photos.', '2026-12-12', 80),
  ('rev-amirsoy-1', 'amirsoy-slope', 5, 'pool', 'Pool open, room matched the photos.', '2026-12-12', 84),
  ('rev-beldersay-1', 'beldersay-view', 5, 'pool', 'Pool open, room matched the photos.', '2026-12-12', 77),
  ('rev-bogustan-1', 'bogustan-orchard', 5, 'pool', 'Pool open, room matched the photos.', '2026-12-12', 79);
