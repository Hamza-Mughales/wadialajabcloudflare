-- Review fields used by the staff screen. The old Filament form stored both.
ALTER TABLE applications ADD COLUMN admin_notes TEXT;
ALTER TABLE applications ADD COLUMN reviewed_at TEXT;
