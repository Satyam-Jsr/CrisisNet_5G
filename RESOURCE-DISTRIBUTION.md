# Resource Distribution Map for CrisisNet 5G

## 📍 Resources are now distributed across Chennai

### Ambulances (5 units)
- **AMB-001**: T Nagar (13.0878, 80.2785) - Central commercial area
- **AMB-002**: Guindy (13.0475, 80.2200) - South Chennai
- **AMB-003**: Saidapet (13.0569, 80.2425) - Central
- **AMB-004**: Adyar (12.9916, 80.2336) - Coastal area
- **AMB-005**: Anna Nagar (13.1067, 80.2761) - North Chennai

### Fire Trucks (4 units)
- **FIRE-001**: Kodambakkam (13.0850, 80.2100) - West Chennai
- **FIRE-002**: Velachery (13.0200, 80.2575) - South
- **FIRE-003**: Nungambakkam (13.0732, 80.2609) - Central business district
- **FIRE-004**: Kotturpuram (12.9800, 80.2200) - Far south

### Police Units (4 units)
- **POL-001**: Teynampet (13.0620, 80.2489) - Central
- **POL-002**: Little Mount (13.0400, 80.2300) - South-central
- **POL-003**: Kilpauk (13.1000, 80.2500) - North
- **POL-004**: Taramani (13.0100, 80.2450) - South IT corridor

## 🎯 Intelligent Allocation

The system now:
1. **Finds the nearest available resource** to each incident using Haversine distance formula
2. **Calculates actual distance** in kilometers
3. **Estimates arrival time** based on distance (approximate 24 km/h average)
4. **Automatically assigns** the closest resource

## 📏 Coverage Area

Resources cover approximately:
- **Latitude range**: 12.98° to 13.11° N (about 14 km span)
- **Longitude range**: 80.21° to 80.28° E (about 7 km span)
- **Total coverage**: ~100 km² of Chennai metropolitan area

## 🔄 How It Works

When an incident is reported:
1. System calculates distance from incident to ALL available resources
2. Selects the resource with minimum distance
3. Assigns that resource and marks it as unavailable
4. Calculates route and ETA
5. Shows route on map from resource location to incident

## 🧪 Test It

Report incidents at different locations to see nearest resource assignment:
- **North**: 13.10, 80.26 → Should assign Anna Nagar ambulance or Kilpauk police
- **South**: 13.00, 80.24 → Should assign Adyar ambulance or Taramani police
- **Central**: 13.07, 80.26 → Should assign T Nagar or Nungambakkam resources

Resources will move to incident locations when assigned!
