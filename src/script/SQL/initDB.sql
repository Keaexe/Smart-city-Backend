DROP TABLE IF EXISTS category CASCADE;
CREATE TABLE category(
    id integer PRIMARY KEY GENERATED ALWAYS AS IDENTITY,
    name varchar NOT NULL,
    icon_path varchar NOT NULL
);

DROP TABLE IF EXISTS user CASCADE;
CREATE TABLE user(
    id integer PRIMARY KEY GENERATED ALWAYS AS IDENTITY,
    name varchar NOT NULL,
    score INTEGER NOT NULL,
    password_hash varchar NOT NULL,
    profile_picture_path varchar
);


DROP TABLE IF EXISTS software CASCADE;
CREATE TABLE software(
    id integer PRIMARY KEY GENERATED ALWAYS AS IDENTITY,
    name varchar NOT NULL,
    picture_path varchar NOT NULL,
    screenshot_1_path varchar NOT NULL,
    screenshot_2_path varchar NOT NULL,
    screenshot_3_path varchar NOT NULL,
    short_description varchar NOT NULL,
    long_descrition varchar NOT NULL,
    is_open boolean NOT NULL,
    last_modified timestamp NOT NULL,
    last_modified_by integer REFERENCES user(id) NOT NULL
);


DROP TABLE IF EXISTS history CASCADE;
CREATE TABLE history(
    id integer PRIMARY KEY GENERATED ALWAYS AS IDENTITY,
    user integer references user(id) NOT NULL,
    software integer references software(id) NOT NULL
);


DROP TABLE IF EXISTS review CASCADE;
CREATE TABLE review(
    id integer PRIMARY KEY GENERATED ALWAYS AS IDENTITY,
    user integer REFERENCES user(id) NOT NULL,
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
