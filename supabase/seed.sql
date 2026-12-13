-- ECE Properties — Seed Data for Supabase
-- Run after supabase/schema.sql

insert into public.agents (id, name, email, phone, sales, active_leads, revenue, status) values
  ('ag-001', 'Carlos Reyes', 'carlos@eceproperties.ph', '+63 912 111 2222', 12, 5, 52000000, 'Active'),
  ('ag-002', 'Ana Santos', 'ana.s@eceproperties.ph', '+63 913 222 3333', 8, 3, 38400000, 'Active'),
  ('ag-003', 'Jose Castillo', 'jose.c@eceproperties.ph', '+63 914 333 4444', 15, 7, 67500000, 'Active'),
  ('ag-004', 'Maria dela Rosa', 'maria.d@eceproperties.ph', '+63 915 444 5555', 6, 2, 24800000, 'Inactive')
on conflict (id) do nothing;

insert into public.subdivisions (id, code, name, project, city, lat, lng, gate, roads, amenities, agent_id, base_psm, seed) values
  ('gm', 'GM', 'ECE Green Meadows', 'ECE Green Meadows', 'Silay', 10.796, 122.968, 'Main Gate', array['Mahogany Road', 'Narra Street', 'Acacia Street', 'Molave Lane', 'Dao Street'], array['Clubhouse', 'Basketball Court', 'Playground', 'Community Park'], 'ag-001', 36000, 0),
  ('hr', 'HR', 'ECE Hillside Residences', 'ECE Hillside Residences', 'Tagaytay', null, null, 'Main Gate', array['Mahogany Road', 'Narra Street', 'Acacia Street', 'Molave Lane', 'Dao Street'], array['Clubhouse', 'Basketball Court', 'Playground', 'Community Park'], 'ag-003', 38000, 3),
  ('gv', 'GV', 'ECE Garden Villas', 'ECE Garden Villas', 'Bacolod', 10.682, 122.953, 'Main Gate', array['Mahogany Road', 'Narra Street', 'Acacia Street', 'Molave Lane', 'Dao Street'], array['Clubhouse', 'Basketball Court', 'Playground', 'Community Park'], 'ag-004', 34000, 5)
on conflict (id) do nothing;

insert into public.condo_buildings (id, name, tower, total_floors, amenities_floor, address) values
  ('bbr-a', 'ECE Bacolod Bay Residences', 'Tower A', 12, 4, 'Bacolod City, Negros Occidental')
on conflict (id) do nothing;

insert into public.properties (
  id, code, name, type, project, price, price_per_sqm, area, lot_area, bedrooms, bathrooms,
  status, image, birds_eye_image, description, features, address, block, lot_number,
  house_model, floors, parking_slots, turnover_date, title_type, gallery, blueprint,
  location_city, condo_building_id, condo_floor, condo_unit, commercial_units, latitude, longitude, agent_id
) values
  (
    'p001', 'ECE-HL-001', 'Casa Verde — Type A', 'House and Lot', 'ECE Green Meadows',
    4800000, 40000, 72, 120, 3, 2, 'Available',
    '/assets/models/model-b/exterior-front.jpg', '/assets/models/model-b/aerial.jpg',
    'A beautifully crafted 3-bedroom home nestled in the heart of ECE Green Meadows.',
    array['Carport for 2 vehicles', 'Garden lot', 'Provision for 2nd floor', 'Ceramic tile flooring', 'Security system ready'],
    'Block 2 Lot 3, ECE Green Meadows, Silay City, Negros Occidental', 'Block 2', 'Lot 3',
    'Casa Verde Type A', 2, 2, 'Q4 2026', 'TCT',
    array['/assets/models/model-b/exterior-front.jpg', '/assets/models/model-b/aerial.jpg', '/assets/models/model-b/living-room.jpg'],
    '{"storeys": 2, "groundFloorRooms": ["Living", "Dining", "Kitchen", "T&B", "Garage"], "secondFloorRooms": ["Bedroom 1", "Bedroom 2", "Bedroom 3", "T&B"]}'::jsonb,
    'Silay', null, null, null, null, 10.796, 122.968, 'ag-001'
  ),
  (
    'p007', 'ECE-CR-081', 'Bacolod Bay Residences — Unit 8A', 'Condominium', 'ECE Bacolod Bay Residences',
    5800000, 128889, 45, null, 1, 1, 'Available',
    'https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?w=800&h=500&fit=crop&auto=format', null,
    'A bright one-bedroom residence with a private balcony and sweeping views across Bacolod.',
    array['Private balcony', 'Pool and fitness center', '24/7 security', 'Backup power', 'High-speed elevators'],
    '8th Floor, ECE Bacolod Bay Residences, Bacolod City, Negros Occidental', 'Tower A', 'Unit 8A',
    'One-Bedroom Suite', 12, 1, 'Q2 2027', 'CCT',
    array['https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?w=1200&h=800&fit=crop&auto=format'],
    '{"storeys": 1, "groundFloorRooms": ["Living / Dining", "Kitchen", "Bedroom", "T&B", "Balcony"], "secondFloorRooms": []}'::jsonb,
    'Bacolod', 'bbr-a', 8, '8A', null, 10.684, 122.952, 'ag-004'
  ),
  (
    'p009', 'ECE-CB-001', 'Lacson Business Hub — 4-Storey Commercial Building', 'Commercial Building', 'ECE Lacson Business Hub',
    38500000, 120313, 980, 320, 0, 8, 'Available',
    '/assets/commercial/lacson-business-hub/exterior-front.jpg', null,
    'A modern 4-storey commercial building on Lacson Street with glass ground-floor storefronts and three office floors.',
    array['Ground-floor retail frontage on Lacson Street', 'Glass curtain-wall office floors', 'Passenger elevator and fire exits', 'Dedicated parking with 12 slots'],
    'Lacson Street, Barangay 18, Bacolod City, Negros Occidental', 'Lacson Street', 'Lot 14',
    '4-Storey Commercial Building', 4, 12, 'Ready for Occupancy', 'TCT',
    array['/assets/commercial/lacson-business-hub/exterior-front.jpg', '/assets/commercial/lacson-business-hub/aerial.jpg', '/assets/commercial/lacson-business-hub/interior.jpg'],
    '{"storeys": 4, "groundFloorRooms": ["Retail Space A", "Retail Space B", "Lobby", "Comfort Rooms"], "secondFloorRooms": ["Open Office", "Meeting Rooms", "Comfort Rooms"]}'::jsonb,
    'Bacolod', null, null, null, 8, 10.676, 122.951, 'ag-003'
  )
on conflict (id) do nothing;
