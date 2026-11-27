-- Brightspoke seed data. Small reference tables are listed; rides and payments
-- are generated deterministically, so every fresh copy holds the same rows.
-- Tests check every stated result against this data, so changing it shows which
-- lessons, items and exercises need new results.

INSERT INTO stations (station_id, name, district, capacity) VALUES
  (1, 'Harbour Square', 'Harbourside', 24),
  (2, 'Old Mill Lane', 'Millbrook', 16),
  (3, 'Central Station', 'City Centre', 30),
  (4, 'University Gate', 'Northfield', 20),
  (5, 'Riverside Park', 'Harbourside', 18),
  (6, 'Market Hall', 'City Centre', 22),
  (7, 'Hilltop Library', 'Northfield', 12),
  (8, 'Ferry Pier', 'Harbourside', 14);

INSERT INTO bikes (bike_id, model, commissioned_on, status) VALUES
  (1, 'Spoke One', '2024-03-01', 'in service'),
  (2, 'Spoke One', '2024-03-01', 'in service'),
  (3, 'Spoke One', '2024-03-01', 'in repair'),
  (4, 'Spoke One', '2024-06-15', 'in service'),
  (5, 'Spoke One', '2024-06-15', 'in service'),
  (6, 'Spoke Cargo', '2025-02-10', 'in service'),
  (7, 'Spoke Cargo', '2025-02-10', 'in service'),
  (8, 'Spoke Two', '2025-09-01', 'in service'),
  (9, 'Spoke Two', '2025-09-01', 'in service'),
  (10, 'Spoke Two', '2025-09-01', 'in repair'),
  (11, 'Spoke Two', '2026-04-20', 'in service'),
  (12, 'Spoke Two', '2026-04-20', 'in service');

INSERT INTO riders (rider_id, first_name, last_name, email, joined_on) VALUES
  (1, 'Amara', 'Okafor', 'amara.okafor@example.com', '2024-04-02'),
  (2, 'Ben', 'Lindqvist', 'ben.lindqvist@example.com', '2024-05-19'),
  (3, 'Chen', 'Wei', 'chen.wei@example.com', '2024-07-08'),
  (4, 'Dalia', 'Haddad', 'dalia.haddad@example.com', '2024-09-30'),
  (5, 'Emil', 'Novak', 'emil.novak@example.com', '2025-01-14'),
  (6, 'Fatima', 'Rahman', 'fatima.rahman@example.com', '2025-03-03'),
  (7, 'Gabriel', 'Costa', 'gabriel.costa@example.com', '2025-04-21'),
  (8, 'Hana', 'Sato', 'hana.sato@example.com', '2025-06-11'),
  (9, 'Ivan', 'Petrov', 'ivan.petrov@example.com', '2025-08-25'),
  (10, 'Jule', 'Becker', 'jule.becker@example.com', '2025-10-09'),
  (11, 'Kofi', 'Mensah', 'kofi.mensah@example.com', '2026-01-17'),
  (12, 'Lena', 'Fischer', 'lena.fischer@example.com', '2026-02-28'),
  (13, 'Marco', 'Rossi', 'marco.rossi@example.com', '2026-04-05'),
  (14, 'Nadia', 'Ali', 'nadia.ali@example.com', '2026-06-22'),
  (15, 'Oscar', 'Dubois', 'oscar.dubois@example.com', '2026-08-30');

INSERT INTO plans (plan_id, name, monthly_fee) VALUES
  (1, 'Pay as you go', 0.00),
  (2, 'Commuter', 19.90),
  (3, 'Unlimited', 34.90);

INSERT INTO memberships (membership_id, rider_id, plan_id, started_on, ended_on) VALUES
  (1, 1, 2, '2024-04-02', '2025-04-01'),
  (2, 1, 3, '2025-04-02', NULL),
  (3, 2, 1, '2024-05-19', NULL),
  (4, 3, 2, '2024-07-08', NULL),
  (5, 4, 3, '2024-09-30', NULL),
  (6, 5, 1, '2025-01-14', '2025-12-31'),
  (7, 6, 2, '2025-03-03', NULL),
  (8, 7, 1, '2025-04-21', NULL),
  (9, 8, 2, '2025-06-11', NULL),
  (10, 9, 3, '2025-08-25', NULL),
  (11, 10, 1, '2025-10-09', NULL),
  (12, 11, 2, '2026-01-17', NULL),
  (13, 12, 1, '2026-02-28', NULL),
  (14, 13, 3, '2026-04-05', NULL),
  (15, 14, 2, '2026-06-22', NULL),
  (16, 15, 1, '2026-08-30', NULL);

-- 60 rides from 1 to 18 September 2026. Rider 5 has no current membership and
-- no rides, so outer joins have something to show.
INSERT INTO rides (ride_id, rider_id, bike_id, start_station_id, end_station_id, started_at, ended_at, distance_km)
SELECT
  n,
  (ARRAY[1, 2, 3, 4, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15])[1 + (n * 5) % 14],
  1 + (n * 7) % 12,
  1 + (n * 3) % 8,
  1 + (n * 5 + 2) % 8,
  timestamp '2026-09-01 07:00' + (n - 1) * interval '7 hours 13 minutes',
  timestamp '2026-09-01 07:00' + (n - 1) * interval '7 hours 13 minutes' + (6 + (n * 11) % 35) * interval '1 minute',
  round((6 + (n * 11) % 35) * 0.25, 2)
FROM generate_series(1, 60) AS n;

-- One payment per ride: 1.00 to unlock plus 0.15 per minute, paid when the ride ends.
INSERT INTO payments (payment_id, ride_id, amount, method, paid_at)
SELECT
  ride_id,
  ride_id,
  round(1.00 + 0.15 * extract(epoch FROM ended_at - started_at) / 60, 2),
  (ARRAY['card', 'app wallet', 'card', 'voucher'])[1 + ride_id % 4],
  ended_at
FROM rides;

INSERT INTO repairs (repair_id, bike_id, reported_on, fault, cost) VALUES
  (1, 3, '2026-09-04', 'Flat rear tyre', 18.50),
  (2, 7, '2026-09-06', 'Loose cargo box hinge', 42.00),
  (3, 10, '2026-09-09', 'Battery not charging', NULL),
  (4, 1, '2026-09-11', 'Brake pads worn', 24.90),
  (5, 3, '2026-09-15', 'Display flickers', NULL),
  (6, 9, '2026-09-17', 'Chain slipping', 15.00);

-- Load the star schema from the operational tables (a small ETL step).
INSERT INTO dim_date (date_key, full_date, day_name, month_name, year)
SELECT
  to_char(d, 'YYYYMMDD')::integer,
  d,
  trim(to_char(d, 'Day')),
  trim(to_char(d, 'Month')),
  extract(year FROM d)::integer
FROM generate_series(date '2026-09-01', date '2026-09-30', interval '1 day') AS d;

INSERT INTO dim_station (station_key, name, district)
SELECT station_id, name, district FROM stations;

INSERT INTO dim_rider (rider_key, full_name, plan)
SELECT r.rider_id, r.first_name || ' ' || r.last_name, coalesce(p.name, 'None')
FROM riders AS r
LEFT JOIN memberships AS m ON m.rider_id = r.rider_id AND m.ended_on IS NULL
LEFT JOIN plans AS p ON p.plan_id = m.plan_id;

INSERT INTO fact_ride (ride_id, date_key, start_station_key, rider_key, duration_min, distance_km, amount)
SELECT
  r.ride_id,
  to_char(r.started_at, 'YYYYMMDD')::integer,
  r.start_station_id,
  r.rider_id,
  (extract(epoch FROM r.ended_at - r.started_at) / 60)::integer,
  r.distance_km,
  p.amount
FROM rides AS r
JOIN payments AS p ON p.ride_id = r.ride_id;
