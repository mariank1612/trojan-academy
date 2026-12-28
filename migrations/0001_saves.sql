-- Encrypted saves. The server can read neither the content nor the sync code.
CREATE TABLE saves (
  id TEXT PRIMARY KEY,          -- hash of the id the device sends
  data TEXT NOT NULL,           -- encrypted on the device
  version INTEGER NOT NULL,     -- goes up with every write
  created INTEGER NOT NULL,     -- day number
  used INTEGER NOT NULL,        -- day number of the last read or write
  writes INTEGER NOT NULL       -- writes on the day in `used`
) WITHOUT ROWID;
CREATE INDEX saves_created ON saves (created);
CREATE INDEX saves_used ON saves (used);
