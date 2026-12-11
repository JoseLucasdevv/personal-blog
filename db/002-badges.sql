CREATE TABLE IF NOT EXISTS badges (
  slug text PRIMARY KEY CHECK (length(slug) <= 100 AND slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  label text NOT NULL CHECK (length(label) BETWEEN 1 AND 40),
  en text NOT NULL CHECK (length(en) BETWEEN 1 AND 40),
  color text NOT NULL CHECK (color ~* '^#[0-9a-f]{6}$')
);
