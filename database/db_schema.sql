
-- This makes sure that foreign_key constraints are observed and that errors will be thrown for violations
PRAGMA foreign_keys=ON;

BEGIN TRANSACTION;


CREATE TABLE IF NOT EXISTS accounts (
    u_id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_name TEXT NOT NULL,
    pass_word TEXT NOT NULL,
    author_id INT,
    FOREIGN KEY (author_id) REFERENCES authors(author_id)
);


CREATE TABLE IF NOT EXISTS authors (
    author_id INTEGER PRIMARY KEY AUTOINCREMENT,
    author_name TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS articles (
    articles_id INTEGER PRIMARY KEY AUTOINCREMENT,
    article_name TEXT NOT NULL,
    entry TEXT NOT NULL, --the user that the email account belongs to
    time_created DATETIME DEFAULT CURRENT_TIMESTAMP,
    date_modified DATETIME,
    deleted INT,
    author_id INT,
    comments TEXT,
    FOREIGN KEY (author_id) REFERENCES authors(author_id)
);

CREATE TABLE IF NOT EXISTS draft_articles (
    draft_id INTEGER PRIMARY KEY AUTOINCREMENT,
    draft_name TEXT NOT NULL,
    entry TEXT NOT NULL,
    time_created DATETIME DEFAULT CURRENT_TIMESTAMP,
    date_modified DATETIME,
    author_id int, --the user that the email account belongs to
    
    FOREIGN KEY (author_id) REFERENCES authors(author_id)
);


INSERT INTO authors ('author_name') VALUES ('raimi jeff');
INSERT INTO authors ('author_name') VALUES ('cedric');



INSERT INTO accounts ('user_name','pass_word', 'author_id') VALUES ('raimi','123',1);
INSERT INTO accounts ('user_name','pass_word', 'author_id') VALUES ('cedric','123',2);

INSERT INTO articles ('article_name','entry','author_id','deleted') VALUES ('testing testing','hi',1,0);
INSERT INTO articles ('article_name','entry','author_id','deleted') VALUES ('hello hello','hi',1,0);
INSERT INTO articles ('article_name','entry','author_id','deleted') VALUES ('this is my official article','hi',1,0);
INSERT INTO articles ('article_name','entry','author_id','deleted') VALUES ('my name is raimi','hi',2,0);

INSERT INTO draft_articles ('draft_name','entry','author_id') VALUES ('hi','hello',1);
INSERT INTO draft_articles ('draft_name','entry','author_id') VALUES ('hi','hello',2);


COMMIT;

