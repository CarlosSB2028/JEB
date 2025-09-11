-- Track user engagement (like/dislike) on startups
CREATE TABLE "startup_engagement" (
    "id" INTEGER PRIMARY KEY AUTOINCREMENT,
    "user_id" INTEGER NOT NULL,
    "startup_id" INTEGER NOT NULL,
    "action" TEXT NOT NULL CHECK (action IN ('like', 'dislike')),
    "created_at" TEXT DEFAULT CURRENT_TIMESTAMP,
    UNIQUE("user_id", "startup_id"),
    FOREIGN KEY("user_id") REFERENCES "user"("id") ON DELETE CASCADE,
    FOREIGN KEY("startup_id") REFERENCES "startup"("id") ON DELETE CASCADE
);
-- Recreate tables
CREATE TABLE "startup" (
    "id" INTEGER PRIMARY KEY AUTOINCREMENT,
    "name" TEXT NOT NULL,
    "email" TEXT NOT NULL UNIQUE,
    "legal_status" TEXT,
    "address" TEXT,
    "phone" TEXT,
    "sector" TEXT,
    "maturity" TEXT,
    "views" INTEGER DEFAULT 0,
    "likes" INTEGER DEFAULT 0,
    "dislikes" INTEGER DEFAULT 0
);

CREATE TABLE "founder" (
    "id" INTEGER PRIMARY KEY AUTOINCREMENT,
    "name" TEXT NOT NULL
);

CREATE TABLE "investor" (
    "id" INTEGER PRIMARY KEY AUTOINCREMENT,
    "name" TEXT NOT NULL,
    "email" TEXT NOT NULL UNIQUE,
    "legal_status" TEXT,
    "address" TEXT,
    "phone" TEXT,
    "created_at" TEXT,
    "description" TEXT,
    "investor_type" TEXT,
    "investment_focus" TEXT
);

CREATE TABLE "user" (
    "id" INTEGER PRIMARY KEY AUTOINCREMENT,
    "name" TEXT NOT NULL,
    "email" TEXT NOT NULL UNIQUE,
    "password" TEXT,
    "role" TEXT NOT NULL,
    "founder_id" INT,
    "investor_id" INT,
    FOREIGN KEY("founder_id") REFERENCES "founder"("id") ON DELETE CASCADE,
    FOREIGN KEY("investor_id") REFERENCES "investor"("id") ON DELETE CASCADE
);

CREATE TABLE "news" (
    "id" INTEGER PRIMARY KEY AUTOINCREMENT,
    "title" TEXT NOT NULL,
    "news_date" TEXT,
    "location" TEXT,
    "category" TEXT,
    "startup_id" INT,
    FOREIGN KEY("startup_id") REFERENCES "startup"("id") ON DELETE CASCADE
);

CREATE TABLE "newsDetail" (
    "id" INTEGER PRIMARY KEY AUTOINCREMENT,
    "title" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "news_date" TEXT,
    "location" TEXT,
    "category" TEXT,
    "startup_id" INT,
    FOREIGN KEY("startup_id") REFERENCES "startup"("id") ON DELETE CASCADE
);

CREATE TABLE "partner" (
    "id" INTEGER PRIMARY KEY AUTOINCREMENT,
    "name" TEXT NOT NULL,
    "email" TEXT NOT NULL UNIQUE,
    "legal_status" TEXT,
    "address" TEXT,
    "phone" TEXT,
    "created_at" TEXT,
    "description" TEXT,
    "partnership_type" TEXT
);

CREATE TABLE "event" (
    "id" INTEGER PRIMARY KEY AUTOINCREMENT,
    "name" TEXT NOT NULL,
    "dates" TEXT,
    "location" TEXT,
    "description" TEXT,
    "event_type" TEXT,
    "target_audience" TEXT
);

CREATE TABLE IF NOT EXISTS founder_startup (
    "founder_id" INT NOT NULL,
    "startup_id" INT NOT NULL,
    PRIMARY KEY ("founder_id", "startup_id"),
    FOREIGN KEY ("founder_id") REFERENCES founder("id") ON DELETE CASCADE,
    FOREIGN KEY ("startup_id") REFERENCES startup("id") ON DELETE CASCADE
);

CREATE TABLE "message" (
    "id" INTEGER PRIMARY KEY AUTOINCREMENT,
    "content" TEXT NOT NULL,
    "senderId" INTEGER NOT NULL,
    "receiverId" INTEGER NOT NULL,
    "createdAt" TEXT DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY("senderId") REFERENCES "user"("id"),
    FOREIGN KEY("receiverId") REFERENCES "user"("id")
);

SELECT name FROM sqlite_master WHERE type='table' AND name NOT LIKE 'sqlite_%' ORDER BY name;