DROP TABLE IF EXISTS category CASCADE;
CREATE TABLE category(
    id integer PRIMARY KEY GENERATED ALWAYS AS IDENTITY,
    name varchar,
    icon_path varchar
);

DROP TABLE IF EXISTS user CASCADE;
CREATE TABLE user(
    id integer PRIMARY KEY GENERATED ALWAYS AS IDENTITY,
    name varchar,
    score INTEGER,
    password_hash varchar,
    profile_picture_path varchar
);


DROP TABLE IF EXISTS software CASCADE;
CREATE TABLE software(
    id integer PRIMARY KEY GENERATED ALWAYS AS IDENTITY,
    name varchar,
    picture_path varchar,
    screenshot_1_path varchar,
    screenshot_2_path varchar,
    screenshot_3_path varchar,
    short_description varchar,
    long_descrition varchar,
    is_open boolean,
    last_modified timestamp,
    last_modified_by integer REFERENCES user(id)
);


DROP TABLE IF EXISTS history CASCADE;
CREATE TABLE history(
    id integer PRIMARY KEY GENERATED ALWAYS AS IDENTITY,
    user integer references user(id),
    software integer references software(id)
);


DROP TABLE IF EXISTS review CASCADE;
CREATE TABLE review(
    id integer PRIMARY KEY GENERATED ALWAYS AS IDENTITY,
    user integer REFERENCES user(id),
    software integer REFERENCES software(id),
    stars_sount smallint (report_count <= 5),
    comment varchar null,
    timestamp timestamp,
    report_count smallint CHECK
);


DROP TABLE IF EXISTS software_category CASCADE;
CREATE TABLE software_category(
    id integer PRIMARY KEY GENERATED ALWAYS AS IDENTITY,
    category integer references category(id),
    software integer references software(id)
);


DROP TABLE IF EXISTS alternative CASCADE;
CREATE TABLE alternative(
    id integer PRIMARY KEY GENERATED ALWAYS AS IDENTITY,
    closed_soft integer references software(id),
    alternative integer references software(id)
);
