-- Demo dataset for the JEB incubator platform.
-- Every company, person and address below is invented for this portfolio demo.
-- The original project pulled its data from the Epitech JEB API, which is not published here.
-- Event dates are relative to the first start so the calendar is never empty.
-- Idempotent: INSERT OR IGNORE on fixed ids, safe to run on every start.

INSERT OR IGNORE INTO startup (id, name, email, legal_status, address, phone, sector, maturity, views, likes, dislikes) VALUES
 (1, 'Verdalis',     'hello@verdalis.demo',     'SAS',  '12 quai de la Fosse, Nantes',   '+33 2 00 00 00 01', 'Sustainability', 'MVP',                120, 18, 2),
 (2, 'Ledgerly',     'team@ledgerly.demo',      'Ltd',  '4 Finsbury Way, London',        '+44 20 0000 0002',  'FinTech',        'Product-Market Fit', 310, 42, 5),
 (3, 'Kinetiq Labs', 'contact@kinetiq.demo',    'GmbH', 'Torstrasse 88, Berlin',         '+49 30 0000 0003',  'DeepTech',       'Prototype',          75,  9,  1),
 (4, 'Classloop',    'hi@classloop.demo',       'SAS',  '5 rue Crébillon, Nantes',       '+33 2 00 00 00 04', 'EdTech',         'MVP',                190, 27, 3),
 (5, 'Pulsecare',    'info@pulsecare.demo',     'BV',   'Keizersgracht 210, Amsterdam',  '+31 20 000 0005',   'HealthTech',     'Idea',               40,  4,  0),
 (6, 'Freightwise',  'ops@freightwise.demo',    'SARL', '22 boulevard de Strasbourg, Lyon', '+33 4 00 00 00 06', 'Logistics',   'Prototype',          88,  11, 4),
 (7, 'Stackpilot',   'founders@stackpilot.demo','SAS',  '9 rue de la Paix, Paris',       '+33 1 00 00 00 07', 'SaaS',           'Product-Market Fit', 420, 55, 6),
 (8, 'Aerofarm',     'grow@aerofarm.demo',      'Oy',   'Mannerheimintie 3, Helsinki',   '+358 9 0000 0008',  'Sustainability', 'Idea',               35,  6,  1);

INSERT OR IGNORE INTO founder (id, name) VALUES
 (1, 'Lena Moreau'), (2, 'Tom Becker'), (3, 'Amina Diallo'), (4, 'Hugo Lambert'),
 (5, 'Sofia Ricci'), (6, 'Noah Janssen'), (7, 'Clara Nguyen'), (8, 'Elias Virtanen');

INSERT OR IGNORE INTO founder_startup (founder_id, startup_id) VALUES
 (1, 1), (2, 3), (3, 2), (4, 4), (4, 7), (5, 5), (6, 6), (7, 7), (8, 8);

INSERT OR IGNORE INTO investor (id, name, email, legal_status, address, phone, description, investor_type, investment_focus) VALUES
 (1, 'Northwind Ventures', 'deals@northwind.demo', 'SAS', 'Paris',     '+33 1 00 00 10 01', 'Seed and Series A fund for European B2B software.', 'Venture Capital', 'B2B'),
 (2, 'Greenbridge Capital','hello@greenbridge.demo','BV', 'Amsterdam', '+31 20 000 1002',   'Climate-focused fund backing hardware and energy.', 'Venture Capital', 'Green'),
 (3, 'Atlas Family Office','office@atlasfo.demo',  'SA',  'Geneva',    '+41 22 000 1003',   'Long-term investor in health and education.',      'Family Office',   'Social Impact'),
 (4, 'Marc Delorme',       'marc@angels.demo',     NULL,  'Nantes',    NULL,                'Business angel, former SaaS founder.',             'Angel',           'Tech');

INSERT OR IGNORE INTO partner (id, name, email, legal_status, address, phone, description, partnership_type) VALUES
 (1, 'CloudNest',     'partners@cloudnest.demo',  'SAS', 'Paris',  NULL, 'Cloud credits and architecture reviews for incubated startups.', 'Technology'),
 (2, 'Region Ouest Innovation', 'contact@roi.demo', 'Public body', 'Nantes', NULL, 'Regional grants and public innovation programmes.', 'Strategic'),
 (3, 'LegalStart Pro', 'team@legalstart.demo',    'SARL','Lyon',   NULL, 'Discounted legal support for company creation.',                'Commercial');

INSERT OR IGNORE INTO event (id, name, dates, location, description, event_type, target_audience) VALUES
 (1, 'Pitch Night',      date('now','+3 days'), 'Nantes',  'Eight startups pitch in five minutes to a panel of investors.', 'Pitch Session', 'Startups'),
 (2, 'Fundraising 101 Workshop',date('now','+10 days'), 'Online',  'Term sheets, valuation and cap tables explained.',             'Workshop',      'Startups'),
 (3, 'Climate Tech Day',        date('now','+17 days'), 'Paris',   'Talks and demos from climate-focused founders.',               'Conference',    'Investors'),
 (4, 'Demo Day',                date('now','+24 days'), 'Nantes',  'End-of-programme demos for the whole incubator.',              'Conference',    'Everyone');

INSERT OR IGNORE INTO news (id, title, news_date, location, category, startup_id) VALUES
 (1, 'Ledgerly closes a 2M seed round',             '2026-02-03', 'London',    'Funding',     2),
 (2, 'Stackpilot launches its public API',          '2026-02-17', 'Paris',     'Launch',      7),
 (3, 'Verdalis wins the regional green award',      '2026-03-01', 'Nantes',    'Award',       1),
 (4, 'Classloop partners with three engineering schools', '2026-03-20', 'Nantes', 'Partnership', 4);

INSERT OR IGNORE INTO newsDetail (id, title, description, news_date, location, category, startup_id) VALUES
 (1, 'Ledgerly closes a 2M seed round', 'Ledgerly raised 2M from Northwind Ventures to automate month-end closing for small finance teams.', '2026-02-03', 'London', 'Funding', 2),
 (2, 'Stackpilot launches its public API', 'Customers can now trigger deployments and read metrics from their own tools.', '2026-02-17', 'Paris', 'Launch', 7),
 (3, 'Verdalis wins the regional green award', 'The jury rewarded its packaging reuse tracker, already tested by twelve local shops.', '2026-03-01', 'Nantes', 'Award', 1),
 (4, 'Classloop partners with three engineering schools', 'Teachers will use Classloop to run peer-review sessions during the spring semester.', '2026-03-20', 'Nantes', 'Partnership', 4);

-- Demo accounts, password for all three: demo1234
INSERT OR IGNORE INTO user (id, name, email, password, role, founder_id, investor_id) VALUES
 (1, 'Admin',       'admin@jeb.demo',    '$2a$10$ODneypq9dumEEa51MTyxfOBUZn0/JQrUNk7Q16UM.XEjbjXsGA..q', 'admin',    NULL, NULL),
 (2, 'Lena Moreau', 'founder@jeb.demo',  '$2a$10$ODneypq9dumEEa51MTyxfOBUZn0/JQrUNk7Q16UM.XEjbjXsGA..q', 'founder',  1,    NULL),
 (3, 'Marc Delorme','investor@jeb.demo', '$2a$10$ODneypq9dumEEa51MTyxfOBUZn0/JQrUNk7Q16UM.XEjbjXsGA..q', 'investor', NULL, NULL);

INSERT OR IGNORE INTO message (id, content, senderId, receiverId) VALUES
 (1, 'Hi Lena, I saw Verdalis at the pitch night. Could we talk next week?', 3, 2),
 (2, 'Hi Marc, with pleasure. Tuesday afternoon works for me.',              2, 3);
