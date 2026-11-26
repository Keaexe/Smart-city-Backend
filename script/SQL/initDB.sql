DROP TABLE IF EXISTS category CASCADE;
CREATE TABLE category(
    id integer PRIMARY KEY GENERATED ALWAYS AS IDENTITY,
    name varchar NOT NULL,
    icon_path varchar NOT NULL
);

DROP TABLE IF EXISTS "user" CASCADE;
CREATE TABLE "user"(
    id integer PRIMARY KEY GENERATED ALWAYS AS IDENTITY,
    name varchar NOT NULL UNIQUE,
    score INTEGER NOT NULL,
    "role" varchar NOT NULL,
    password_hash varchar NOT NULL,
    profile_picture_path varchar
);


DROP TABLE IF EXISTS software CASCADE;
CREATE TABLE software(
    id integer PRIMARY KEY GENERATED ALWAYS AS IDENTITY,
    user_id integer references "user"(id) NOT NULL,
    name varchar NOT NULL,
    picture_path varchar NOT NULL,
    screenshot_1_path varchar NOT NULL,
    screenshot_2_path varchar NOT NULL,
    screenshot_3_path varchar NOT NULL,
    short_description varchar NOT NULL,
    long_description varchar NOT NULL,
    is_open boolean NOT NULL,
    is_active boolean DEFAULT false NOT NULL,
    is_validated boolean DEFAULT false NOT NULL,
    last_modified timestamp NOT NULL DEFAULT NOW(),
    last_modified_by integer REFERENCES "user"(id) NOT NULL,
    CHECK(NOT is_active OR is_validated)
);


DROP TABLE IF EXISTS history CASCADE;
CREATE TABLE history(
    id integer PRIMARY KEY GENERATED ALWAYS AS IDENTITY,
    "user" integer references "user"(id) NOT NULL,
    software integer references software(id) NOT NULL,
    "timestamp" timestamp NOT NULL
);


DROP TABLE IF EXISTS review CASCADE;
CREATE TABLE review(
    id integer PRIMARY KEY GENERATED ALWAYS AS IDENTITY,
    "user" integer REFERENCES "user"(id) NOT NULL,
    software integer REFERENCES software(id) NOT NULL,
    stars_count smallint CHECK (stars_count BETWEEN 0 AND 5) NOT NULL,
    comment varchar NULL,
    timestamp timestamp NOT NULL,
    report_count smallint CHECK (report_count >= 0) DEFAULT 0
);


DROP TABLE IF EXISTS software_category CASCADE;
CREATE TABLE software_category(
    id integer PRIMARY KEY GENERATED ALWAYS AS IDENTITY,
    category integer references category(id) NOT NULL,
    software integer references software(id) NOT NULL
);


DROP TABLE IF EXISTS alternative CASCADE;
CREATE TABLE alternative(
    id integer PRIMARY KEY GENERATED ALWAYS AS IDENTITY,
    closed_soft integer references software(id) NOT NULL,
    alternative integer references software(id) NOT NULL
);

-- TEST FILLING
-- 1. Insert Categories
INSERT INTO category (name, icon_path) VALUES
('Design', '/icons/design.png'),
('Productivity', '/icons/productivity.png');

-- 2. Insert Users
INSERT INTO "user" (name, score, "role", password_hash, profile_picture_path) VALUES
('DELETED', 0, 'user', 'password', NULL),
('Alice', 150, 'user', 'hashed_pwd_123', '/profiles/alice.jpg'),
('Bob', 80, 'moderator', 'hashed_pwd_456', NULL),
('JohnDoe', 1000, 'admin', '$argon2id$v=19$m=65536,t=3,p=4$Wh5nKc3FuY1qDH+M+n9xtg$4Ct9D/4ZVIH2A13p7CGmV2Wwo12ItC7GHNYj+pau8oE', NULL);

-- 3. Insert Software
-- (Using the exact column name 'long_descrition' from your schema)
INSERT INTO software (name, user_id, picture_path, screenshot_1_path, screenshot_2_path, screenshot_3_path, short_description, long_description, is_open, is_active, is_validated, last_modified, last_modified_by) VALUES
('PhotoEdit Pro', 1, '/soft/photoedit.png', '/soft/pe_1.png', '/soft/pe_2.png', '/soft/pe_3.png', 'Closed source editor', 'A very expensive and closed source photo editing tool.', false, true, true, CURRENT_TIMESTAMP, 1),
('GIMP', 2, '/soft/gimp.png', '/soft/gimp_1.png', '/soft/gimp_2.png', '/soft/gimp_3.png', 'Open source editor', 'A free and open source alternative for photo editing.', true, true, true, CURRENT_TIMESTAMP, 2),
('OfficeSuite', 3, '/soft/office.png', '/soft/off_1.png', '/soft/off_2.png', '/soft/off_3.png', 'Office tools', 'Proprietary office productivity suite.', false, false, true, CURRENT_TIMESTAMP, 1);

-- 4. Insert History
INSERT INTO history ("user", software, "timestamp") VALUES
(1, 2, CURRENT_TIMESTAMP), -- Alice viewed GIMP
(2, 1, CURRENT_TIMESTAMP); -- Bob viewed PhotoEdit Pro

-- 5. Insert Reviews
INSERT INTO review ("user", software, stars_count, comment, timestamp, report_count) VALUES
(1, 2, 5, 'Amazing free alternative!', CURRENT_TIMESTAMP, 0),
(2, 1, 2, 'Too expensive.', CURRENT_TIMESTAMP, 1);

-- 6. Insert Software Categories
INSERT INTO software_category (category, software) VALUES
(1, 1), -- PhotoEdit Pro is Design
(1, 2), -- GIMP is Design
(2, 3); -- OfficeSuite is Productivity

-- 7. Insert Alternatives
INSERT INTO alternative (closed_soft, alternative) VALUES
(1, 2); -- GIMP is an alternative to PhotoEdit Pro
