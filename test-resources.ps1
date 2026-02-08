# Test Resource Distribution
Write-Host "`n=== Testing Resource Distribution ===" -ForegroundColor Cyan
Write-Host ""

# Check if backend is running
try {
    $testResp = Invoke-WebRequest -Uri "http://localhost:8000/resources" -UseBasicParsing -TimeoutSec 2
    $data = $testResp.Content | ConvertFrom-Json
    
    Write-Host "✅ Backend is running" -ForegroundColor Green
    Write-Host ""
    Write-Host "Resources found: $($data.resources.Count)" -ForegroundColor Yellow
    Write-Host ""
    
    # Group by type
    $ambulances = $data.resources | Where-Object { $_.type -eq "ambulance" }
    $fireTrucks = $data.resources | Where-Object { $_.type -eq "fire_truck" }
    $police = $data.resources | Where-Object { $_.type -eq "police" }
    
    Write-Host "🚑 Ambulances ($($ambulances.Count)):" -ForegroundColor Cyan
    foreach ($amb in $ambulances) {
        $status = if ($amb.available) { "✅ Available" } else { "🔴 Busy" }
        Write-Host "  $($amb.id): ($([math]::Round($amb.latitude, 4)), $([math]::Round($amb.longitude, 4))) $status" -ForegroundColor White
    }
    
    Write-Host ""
    Write-Host "🚒 Fire Trucks ($($fireTrucks.Count)):" -ForegroundColor Cyan
    foreach ($fire in $fireTrucks) {
        $status = if ($fire.available) { "✅ Available" } else { "🔴 Busy" }
        Write-Host "  $($fire.id): ($([math]::Round($fire.latitude, 4)), $([math]::Round($fire.longitude, 4))) $status" -ForegroundColor White
    }
    
    Write-Host ""
    Write-Host "🚓 Police Units ($($police.Count)):" -ForegroundColor Cyan
    foreach ($pol in $police) {
        $status = if ($pol.available) { "✅ Available" } else { "🔴 Busy" }
        Write-Host "  $($pol.id): ($([math]::Round($pol.latitude, 4)), $([math]::Round($pol.longitude, 4))) $status" -ForegroundColor White
    }
    
    # Calculate spread
    Write-Host ""
    Write-Host "📏 Coverage Analysis:" -ForegroundColor Yellow
    $allLats = $data.resources | ForEach-Object { $_.latitude }
    $allLons = $data.resources | ForEach-Object { $_.longitude }
    
    $minLat = ($allLats | Measure-Object -Minimum).Minimum
    $maxLat = ($allLats | Measure-Object -Maximum).Maximum
    $minLon = ($allLons | Measure-Object -Minimum).Minimum
    $maxLon = ($allLons | Measure-Object -Maximum).Maximum
    
    $latSpan = [math]::Round(($maxLat - $minLat) * 111, 2)  # Rough km conversion
    $lonSpan = [math]::Round(($maxLon - $minLon) * 88, 2)   # Rough km conversion at this latitude
    
    Write-Host "  Latitude span: $minLat to $maxLat (~$latSpan km)" -ForegroundColor White
    Write-Host "  Longitude span: $minLon to $maxLon (~$lonSpan km)" -ForegroundColor White
    
    $availableCount = ($data.resources | Where-Object { $_.available }).Count
    Write-Host ""
    Write-Host "Status: $availableCount available, $($data.resources.Count - $availableCount) busy" -ForegroundColor $(if ($availableCount -eq $data.resources.Count) { "Green" } else { "Yellow" })
    
    # Test nearest resource calculation
    Write-Host ""
    Write-Host "🧪 Testing Allocation:" -ForegroundColor Yellow
    Write-Host "  Simulating incident at VIT Chennai (13.0827, 80.2707)..." -ForegroundColor Gray
    
    $testIncident = @{
        type = "medical"
        severity = 3
        latitude = 13.0827
        longitude = 80.2707
    } | ConvertTo-Json
    
    try {
        $allocResp = Invoke-WebRequest -Uri "http://localhost:8000/report" -Method POST -ContentType "application/json" -Body $testIncident -UseBasicParsing
        $allocData = $allocResp.Content | ConvertFrom-Json
        
        if ($allocData.assignment) {
            Write-Host "  ✅ Nearest resource allocated: $($allocData.assignment.assigned_resource_id)" -ForegroundColor Green
            Write-Host "     Distance: $($allocData.assignment.distance) km" -ForegroundColor White
            Write-Host "     Resource type: $($allocData.assignment.resource_type)" -ForegroundColor White
        } else {
            Write-Host "  ℹ️ No resources available" -ForegroundColor Yellow
        }
    } catch {
        Write-Host "  ⚠️ Could not test allocation" -ForegroundColor Yellow
    }
    
} catch {
    Write-Host "❌ Backend not running" -ForegroundColor Red
    Write-Host ""
    Write-Host "Start backend with:" -ForegroundColor Yellow
    Write-Host "  cd backend" -ForegroundColor Gray
    Write-Host "  python -m uvicorn main:app --host 0.0.0.0 --port 8000 --reload" -ForegroundColor Gray
}

Write-Host ""
Write-Host "========================" -ForegroundColor Cyan
Write-Host ""
