-- Brightspoke's operational (OLTP) database: a normalized schema for an e-bike
-- sharing service, plus a small star schema for analytics (PLAN.md §5).
-- Every person, place and figure is invented.

CREATE TABLE stations (
  station_id  integer      PRIMARY KEY,
  name        varchar(60)  NOT NULL UNIQUE,
  district    varchar(40)  NOT NULL,
  capacity    integer      NOT NULL CHECK (capacity > 0)
);

CREATE TABLE bikes (
  bike_id         integer      PRIMARY KEY,
  model           varchar(40)  NOT NULL,
  commissioned_on date         NOT NULL,
  status          varchar(20)  NOT NULL DEFAULT 'in service'
);

CREATE TABLE riders (
  rider_id    integer      PRIMARY KEY,
  first_name  varchar(40)  NOT NULL,
  last_name   varchar(40)  NOT NULL,
  email       varchar(80)  NOT NULL UNIQUE,
  joined_on   date         NOT NULL
);

CREATE TABLE plans (
  plan_id      integer       PRIMARY KEY,
  name         varchar(30)   NOT NULL UNIQUE,
  monthly_fee  numeric(6,2)  NOT NULL
);

CREATE TABLE memberships (
  membership_id  integer  PRIMARY KEY,
  rider_id       integer  NOT NULL REFERENCES riders (rider_id),
  plan_id        integer  NOT NULL REFERENCES plans (plan_id),
  started_on     date     NOT NULL,
  ended_on       date
);

CREATE TABLE rides (
  ride_id           integer       PRIMARY KEY,
  rider_id          integer       NOT NULL REFERENCES riders (rider_id),
  bike_id           integer       NOT NULL REFERENCES bikes (bike_id),
  start_station_id  integer       NOT NULL REFERENCES stations (station_id),
  end_station_id    integer       NOT NULL REFERENCES stations (station_id),
  started_at        timestamp     NOT NULL,
  ended_at          timestamp     NOT NULL,
  distance_km       numeric(5,2)  NOT NULL
);

CREATE TABLE payments (
  payment_id  integer       PRIMARY KEY,
  ride_id     integer       NOT NULL UNIQUE REFERENCES rides (ride_id),
  amount      numeric(6,2)  NOT NULL,
  method      varchar(20)   NOT NULL,
  paid_at     timestamp     NOT NULL
);

CREATE TABLE repairs (
  repair_id    integer       PRIMARY KEY,
  bike_id      integer       NOT NULL REFERENCES bikes (bike_id),
  reported_on  date          NOT NULL,
  fault        varchar(80)   NOT NULL,
  cost         numeric(7,2)
);

CREATE INDEX idx_rides_rider ON rides (rider_id);
CREATE INDEX idx_rides_started_at ON rides (started_at);

CREATE VIEW active_members AS
  SELECT r.rider_id, r.first_name, r.last_name, p.name AS plan
  FROM riders AS r
  JOIN memberships AS m ON m.rider_id = r.rider_id
  JOIN plans AS p ON p.plan_id = m.plan_id
  WHERE m.ended_on IS NULL;

-- Star schema: one fact table of rides surrounded by dimension tables.
CREATE TABLE dim_date (
  date_key    integer      PRIMARY KEY,
  full_date   date         NOT NULL UNIQUE,
  day_name    varchar(10)  NOT NULL,
  month_name  varchar(10)  NOT NULL,
  year        integer      NOT NULL
);

CREATE TABLE dim_station (
  station_key  integer      PRIMARY KEY,
  name         varchar(60)  NOT NULL,
  district     varchar(40)  NOT NULL
);

CREATE TABLE dim_rider (
  rider_key  integer      PRIMARY KEY,
  full_name  varchar(81)  NOT NULL,
  plan       varchar(30)  NOT NULL
);

CREATE TABLE fact_ride (
  ride_id            integer       PRIMARY KEY,
  date_key           integer       NOT NULL REFERENCES dim_date (date_key),
  start_station_key  integer       NOT NULL REFERENCES dim_station (station_key),
  rider_key          integer       NOT NULL REFERENCES dim_rider (rider_key),
  duration_min       integer       NOT NULL,
  distance_km        numeric(5,2)  NOT NULL,
  amount             numeric(6,2)  NOT NULL
);
