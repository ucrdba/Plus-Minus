# CSV Import/Export Features

## Game Information Import

### How to Import Game Information

1. Open the **Game Information** modal in your application
2. Click the **"Choose CSV File"** button in the import section
3. Select your CSV file containing game information
4. The form fields will be automatically populated with the data from the CSV

### CSV Format

The CSV file should contain the following columns in this order:
- **Opponent**: Name of the opposing team
- **Date**: Game date (various formats accepted, e.g., 2025-12-05, 12/05/2025)
- **Time**: Game time (e.g., 14:00, 2:00 PM)
- **Location**: Game location/venue

### Example CSV File

```csv
Opponent,Date,Time,Location
Eagles FC,2025-12-05,14:00,Central Park Field 3
```

### Download Template

Click the **"Download Template"** button in the Game Information modal to get a sample CSV file with the correct format.

---

## Game Statistics Export

### How to Export Game Statistics

1. Open the **Player Statistics Report** modal
2. Click the **"Export CSV"** button
3. The CSV file will automatically download with all player statistics

### Export Contents

The exported CSV includes:
- Game metadata (opponent, date, time, location)
- Player statistics:
  - Player Name
  - Score %
  - Playing Time (MM:SS format)
  - Total Touches
  - Plus (+)
  - Minus (-)
  - Clear (C)
- Team totals

### Example Export

```csv
Game Statistics - Eagles FC
Date: 2025-12-05
Time: 14:00
Location: Central Park Field 3

Player,Score %,Playing Time,Total Touches,Plus (+),Minus (-),Clear (C)
GK,75,45:30,120,90,30,0
LB,80,42:15,95,76,19,0
...
TEAM TOTAL,78,,450,350,100,0
```

---

## Notes

- CSV files support quoted values for fields containing commas
- Date formats are automatically parsed and converted
- Import validates the CSV structure and provides error messages if issues are found
- Export filenames are automatically generated based on opponent name and date
