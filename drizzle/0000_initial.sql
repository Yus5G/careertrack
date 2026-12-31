CREATE TABLE IF NOT EXISTS applications (
  id TEXT PRIMARY KEY,
  owner TEXT NOT NULL,
  company TEXT NOT NULL,
  role TEXT NOT NULL,
  status TEXT NOT NULL CHECK(status IN ('Wishlist','Applied','Interview','Offer','Rejected','Withdrawn')),
  location TEXT NOT NULL DEFAULT '',
  link TEXT NOT NULL DEFAULT '',
  applied_date TEXT NOT NULL DEFAULT '',
  deadline TEXT NOT NULL DEFAULT '',
  notes TEXT NOT NULL DEFAULT '',
  demo INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS applications_owner ON applications(owner, updated_at);
