# Restore Zain HMS Data to MySQL

## Prerequisites
- MySQL Server installed and running
- MySQL command-line client or MySQL Workbench

## Step-by-Step Restore Process

### 1. Create MySQL Database
```bash
mysql -u root -p < mysql_restore/setup_mysql_database.sql
```

### 2. Import Data
```bash
mysql -u root -p zain_hms < mysql_restore/zain_hms_insert.sql
```

### 3. Verify Data Import
```bash
mysql -u root -p -e "SELECT COUNT(*) FROM zain_hms.users; SELECT COUNT(*) FROM zain_hms.patients;"
```

## Files Generated

| File | Purpose |
|------|---------|
| `setup_mysql_database.sql` | Create database and tables |
| `zain_hms_insert.sql` | Insert all data |
| `zain_hms_backup.json` | JSON format backup |
| `*.csv` | Individual table exports |

## Alternative: Restore Using Python Script

If you prefer to restore programmatically:

```bash
cd "c:\Users\ZAIN\Desktop\zain hms"
.\\.venv\Scripts\Activate.ps1
python restore_mysql_from_sqlite.py
```

## Backup Files Location

- **SQLite Backup:** `database/zain_hms_sqlite_backup_20260308_172109.db`
- **Export Files:** `database/mysql_restore/`

## Safety Notes

✅ All export files are READ-ONLY copies to restore from  
✅ Original SQLite backup is never modified  
✅ MongoDB data is preserved (not affected)  
✅ You can restore to MySQL without losing current data  

## Rollback Instructions

If something goes wrong:
1. Drop the MySQL database: `DROP DATABASE zain_hms;`
2. Start over from Step 1

## Need Help?

Check these files for details:
- Export data in JSON: `zain_hms_backup.json`
- Export data in CSV: `<tablename>.csv`
- Debug any issues with specific table exports
