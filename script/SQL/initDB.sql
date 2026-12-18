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
DROP TABLE IF EXISTS software_draft CASCADE;

CREATE TABLE software_draft(
    id integer PRIMARY KEY GENERATED ALWAYS AS IDENTITY,
    software integer NULL,
    name varchar NOT NULL,
    logo_path varchar NOT NULL,
    screenshot_1_path varchar NOT NULL,
    screenshot_2_path varchar NOT NULL,
    screenshot_3_path varchar NOT NULL,
    short_description varchar NOT NULL,
    long_description varchar NOT NULL,
    is_open boolean NOT NULL,
    is_validated boolean NOT NULL DEFAULT false,
    created_by integer REFERENCES "user"(id) NOT NULL,
    last_modified timestamp NOT NULL DEFAULT NOW(),
    last_modified_by integer REFERENCES "user"(id) NOT NULL
);

CREATE TABLE software(
    id integer PRIMARY KEY GENERATED ALWAYS AS IDENTITY,
    current_draft integer REFERENCES software_draft(id) NOT NULL UNIQUE
);

ALTER TABLE software_draft ADD CONSTRAINT draft_software_fk
    FOREIGN KEY (software) REFERENCES software(id);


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
    stars_count decimal(2,1) CHECK (stars_count BETWEEN 0.5 AND 5) NOT NULL,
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
('DELETED', 0, 'user', 'password', 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRBJf15ZIN1CEUz0DEt0EsnnAo4Ry513QcNbvtfDgxeJQ&s=10'),
('Alice', 150, 'user', 'hashed_pwd_123', 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRg81Ug7aMzplv1cBCJ3hNs4Rw0NlsNoNm2eP0UP29y_w&s=10'),
('Bob', 80, 'moderator', 'hashed_pwd_456', 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQCCki3YEfSOAQF7CTXlzes9B8gjnTYlAnJ3iXOThQpDQ&s=10'),
('JohnDoe', 1000, 'admin', '$argon2id$v=19$m=65536,t=3,p=4$Wh5nKc3FuY1qDH+M+n9xtg$4Ct9D/4ZVIH2A13p7CGmV2Wwo12ItC7GHNYj+pau8oE', 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSKRyLpv3blESLzPw64SylYNiU9D5G5DjHxIE21TGKVIQ&s=10'),
('user', 40, 'user', '$argon2id$v=19$m=65536,t=3,p=4$ijWrh4P4KD75rsW8HO0K4w$sO6SmbCkH5RQF9StSAw0zhmGUxsqRmvxkxLp54ouldE', 'https://upload.wikimedia.org/wikipedia/commons/1/12/User_icon_2.svg?utm_source=fr.wikipedia.org&utm_campaign=index&utm_content=original'),
('moderator', 60, 'moderator', '$argon2id$v=19$m=65536,t=3,p=4$3pph+oMtm1XmLziMCf4e5Q$v2DrV8W99d9qRBe+S2s5yWu47KDBHyrC4Mlc85q+WGA', 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcT6a-FYhibwN_3MI2oymR4fFb8xP83GRU1QWk0F3c58Zw&s'),
('admin', 130, 'admin', '$argon2id$v=19$m=65536,t=3,p=4$T9dxi3nuwqRjwbXX4j2FDQ$ULD+aM0E8OA1cVqqwpGZPmUJlF4nxFqXp3yXtRsHrrg', 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcR5-sFSllY5Wsvgs6FK2Kq9wHUwxfuGBEwBYeUQ2PSvsw&s=10');
-- 3. Insert Software (one validated draft per software, then the software pointing to it)
INSERT INTO software_draft (name, logo_path, screenshot_1_path, screenshot_2_path, screenshot_3_path, short_description, long_description, is_open, is_validated, last_modified, created_by, last_modified_by) VALUES
('PhotoEdit Pro', 'images/seed/photoedit.png', 'images/seed/pe_1.png', 'images/seed/pe_2.png', 'images/seed/pe_3.png', 'Closed source editor', 'A very expensive and closed source photo editing tool.', false, true, CURRENT_TIMESTAMP, 1, 1),
('GIMP', 'images/seed/gimp.png', 'images/seed/gimp_1.png', 'images/seed/gimp_2.png', 'images/seed/gimp_3.png', 'Open source editor', 'A free and open source alternative for photo editing.', true, true, CURRENT_TIMESTAMP, 2, 2),
('OfficeSuite', 'images/seed/office.png', 'images/seed/off_1.png', 'images/seed/off_2.png', 'images/seed/off_3.png', 'Office tools', 'Proprietary office productivity suite.', false, true, CURRENT_TIMESTAMP, 1, 1),
('Adobe Illustrator', 'images/seed/illustrator.png', 'images/seed/illustrator_1.png', 'images/seed/illustrator_2.png', 'images/seed/illustrator_3.png', 'Vector graphics editor', 'Industry standard vector design tool, subscription only.', false, true, CURRENT_TIMESTAMP, 3, 3),
('Inkscape', 'images/seed/inkscape.png', 'images/seed/inkscape_1.png', 'images/seed/inkscape_2.png', 'images/seed/inkscape_3.png', 'Open source vector editor', 'Free and open source vector graphics editor using SVG as its native format.', true, true, CURRENT_TIMESTAMP, 2, 2),
('Adobe Lightroom', 'images/seed/lightroom.png', 'images/seed/lightroom_1.png', 'images/seed/lightroom_2.png', 'images/seed/lightroom_3.png', 'Photo management and RAW editing', 'Proprietary photo organizer and RAW developer, subscription only.', false, true, CURRENT_TIMESTAMP, 3, 3),
('darktable', 'images/seed/darktable.png', 'images/seed/darktable_1.png', 'images/seed/darktable_2.png', 'images/seed/darktable_3.png', 'Open source RAW developer', 'Free and open source photography workflow application and RAW developer.', true, true, CURRENT_TIMESTAMP, 2, 2),
('LibreOffice', 'images/seed/libreoffice.png', 'images/seed/libreoffice_1.png', 'images/seed/libreoffice_2.png', 'images/seed/libreoffice_3.png', 'Open source office suite', 'Free office suite with a word processor, spreadsheets and presentations.', true, true, CURRENT_TIMESTAMP, 2, 2),
('Notion', 'images/seed/notion.png', 'images/seed/notion_1.png', 'images/seed/notion_2.png', 'images/seed/notion_3.png', 'Notes and project management', 'Proprietary all-in-one workspace for notes, wikis and tasks.', false, true, CURRENT_TIMESTAMP, 3, 3),
('Joplin', 'images/seed/joplin.png', 'images/seed/joplin_1.png', 'images/seed/joplin_2.png', 'images/seed/joplin_3.png', 'Open source note taking', 'Free and open source note taking app with Markdown and end-to-end encrypted sync.', true, true, CURRENT_TIMESTAMP, 2, 2),
('Final Cut Pro', 'images/seed/finalcut.png', 'images/seed/finalcut_1.png', 'images/seed/finalcut_2.png', 'images/seed/finalcut_3.png', 'Professional video editor', 'Proprietary video editing software, macOS only.', false, true, CURRENT_TIMESTAMP, 3, 3),
('Kdenlive', 'images/seed/kdenlive.png', 'images/seed/kdenlive_1.png', 'images/seed/kdenlive_2.png', 'images/seed/kdenlive_3.png', 'Open source video editor', 'Free and open source multi-track video editor.', true, true, CURRENT_TIMESTAMP, 2, 2),
('Autodesk Maya', 'images/seed/maya.png', 'images/seed/maya_1.png', 'images/seed/maya_2.png', 'images/seed/maya_3.png', '3D modeling and animation', 'Proprietary 3D computer graphics software used in film and games.', false, true, CURRENT_TIMESTAMP, 3, 3),
('Blender', 'images/seed/blender.png', 'images/seed/blender_1.png', 'images/seed/blender_2.png', 'images/seed/blender_3.png', 'Open source 3D creation suite', 'Free and open source 3D suite: modeling, animation, rendering and video editing.', true, true, CURRENT_TIMESTAMP, 2, 2),
('Slack', 'images/seed/slack.png', 'images/seed/slack_1.png', 'images/seed/slack_2.png', 'images/seed/slack_3.png', 'Team messaging', 'Proprietary messaging platform for teams.', false, true, CURRENT_TIMESTAMP, 3, 3),
('Element', 'images/seed/element.png', 'images/seed/element_1.png', 'images/seed/element_2.png', 'images/seed/element_3.png', 'Open source team messaging', 'Free and open source messaging client for the decentralized Matrix protocol.', true, true, CURRENT_TIMESTAMP, 2, 2),
('Google Chrome', 'images/seed/chrome.png', 'images/seed/chrome_1.png', 'images/seed/chrome_2.png', 'images/seed/chrome_3.png', 'Web browser', 'Proprietary web browser developed by Google.', false, true, CURRENT_TIMESTAMP, 3, 3),
('Firefox', 'images/seed/firefox.png', 'images/seed/firefox_1.png', 'images/seed/firefox_2.png', 'images/seed/firefox_3.png', 'Open source web browser', 'Free and open source web browser developed by Mozilla.', true, true, CURRENT_TIMESTAMP, 2, 2);

INSERT INTO software (current_draft) SELECT id FROM software_draft ORDER BY id;
UPDATE software_draft d SET software = s.id FROM software s WHERE s.current_draft = d.id;

-- pending drafts: a modification of GIMP and a proposition for a new software
INSERT INTO software_draft (software, name, logo_path, screenshot_1_path, screenshot_2_path, screenshot_3_path, short_description, long_description, is_open, is_validated, created_by, last_modified_by) VALUES
(2, 'GIMP', 'images/seed/gimp.png', 'images/seed/gimp_1.png', 'images/seed/gimp_2.png', 'images/seed/gimp_3.png', 'GNU Image Manipulation Program', 'A free and open source raster graphics editor, alternative to proprietary photo editors.', true, false, 5, 5),
(NULL, 'Krita', 'images/seed/krita.png', 'images/seed/krita_1.png', 'images/seed/krita_2.png', 'images/seed/krita_3.png', 'Open source digital painting', 'Free and open source painting program made by artists.', true, false, 5, 5);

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
(2, 3), -- OfficeSuite is Productivity
(1, 4), (1, 5), (1, 6), (1, 7), -- Illustrator, Inkscape, Lightroom, darktable are Design
(1, 8), (1, 9), (1, 10), (1, 11), (1, 12), (1, 13), -- video and 3D tools are Design
(2, 8), (2, 9), (2, 10), -- LibreOffice, Notion, Joplin are Productivity
(2, 15), (2, 16); -- Slack, Element are Productivity

-- 7. Insert Alternatives
INSERT INTO alternative (closed_soft, alternative) VALUES
(1, 2), -- GIMP is an alternative to PhotoEdit Pro
(4, 5), -- Inkscape -> Illustrator
(6, 7), -- darktable -> Lightroom
(3, 8), -- LibreOffice -> OfficeSuite
(9, 10), -- Joplin -> Notion
(11, 12), -- Kdenlive -> Final Cut Pro
(13, 14), -- Blender -> Maya
(15, 16), -- Element -> Slack
(17, 18); -- Firefox -> Chrome
