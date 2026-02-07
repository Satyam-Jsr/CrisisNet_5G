"""
Duplicate Detection & Report Management
Handles duplicate incident reports and merges them intelligently
"""
from typing import List, Optional, Tuple
from datetime import datetime, timedelta
from models import Incident
from advanced_allocation import haversine_distance

# Configuration
DUPLICATE_RADIUS_KM = 0.3  # 300 meters - incidents within this are potential duplicates
DUPLICATE_TIME_WINDOW = 600  # 10 minutes - only check recent incidents
TYPE_MATCH_REQUIRED = True  # Must be same type to be duplicate


def calculate_similarity_score(inc1: Incident, inc2: Incident) -> float:
    """
    Calculate similarity score between two incidents
    
    Args:
        inc1: First incident
        inc2: Second incident
    
    Returns:
        Similarity score (0-100, higher = more similar)
    """
    score = 0.0
    
    # 1. Location proximity (40 points)
    distance = haversine_distance(
        inc1.latitude, inc1.longitude,
        inc2.latitude, inc2.longitude
    )
    
    if distance <= 0.1:  # Within 100m
        score += 40
    elif distance <= 0.3:  # Within 300m
        score += 30
    elif distance <= 0.5:  # Within 500m
        score += 20
    elif distance <= 1.0:  # Within 1km
        score += 10
    
    # 2. Incident type (30 points)
    if inc1.type == inc2.type:
        score += 30
    
    # 3. Severity similarity (15 points)
    severity_diff = abs(inc1.severity - inc2.severity)
    if severity_diff == 0:
        score += 15
    elif severity_diff == 1:
        score += 10
    elif severity_diff == 2:
        score += 5
    
    # 4. Time proximity (15 points)
    time_diff = abs((inc1.timestamp - inc2.timestamp).total_seconds())
    if time_diff < 60:  # Within 1 minute
        score += 15
    elif time_diff < 300:  # Within 5 minutes
        score += 10
    elif time_diff < 600:  # Within 10 minutes
        score += 5
    
    return score


def detect_duplicate(new_incident: Incident, existing_incidents: List[Incident]) -> Optional[Tuple[Incident, float]]:
    """
    Detect if new incident is a duplicate of existing ones
    
    Args:
        new_incident: The newly reported incident
        existing_incidents: List of existing incidents
    
    Returns:
        Tuple of (matching_incident, similarity_score) or None
    """
    # Filter to recent incidents only
    cutoff_time = new_incident.timestamp - timedelta(seconds=DUPLICATE_TIME_WINDOW)
    recent_incidents = [
        inc for inc in existing_incidents 
        if inc.timestamp > cutoff_time and inc.id != new_incident.id
    ]
    
    if not recent_incidents:
        return None
    
    # Calculate similarity with all recent incidents
    matches = []
    for existing in recent_incidents:
        # Quick distance check first
        distance = haversine_distance(
            new_incident.latitude, new_incident.longitude,
            existing.latitude, existing.longitude
        )
        
        if distance > DUPLICATE_RADIUS_KM:
            continue
        
        # Type must match if required
        if TYPE_MATCH_REQUIRED and new_incident.type != existing.type:
            continue
        
        # Calculate full similarity score
        score = calculate_similarity_score(new_incident, existing)
        matches.append((existing, score))
    
    if not matches:
        return None
    
    # Sort by score (highest first)
    matches.sort(key=lambda x: x[1], reverse=True)
    
    # Return best match if score is high enough (70+ is likely duplicate)
    best_match, best_score = matches[0]
    
    if best_score >= 70:
        return (best_match, best_score)
    
    return None


def merge_duplicate_incidents(original: Incident, duplicate: Incident) -> Incident:
    """
    Merge duplicate incident into original, taking the more severe attributes
    
    Args:
        original: The original incident
        duplicate: The duplicate report
    
    Returns:
        Updated original incident
    """
    # Take higher severity
    if duplicate.severity > original.severity:
        original.severity = duplicate.severity
    
    # Average location if close (refine location estimate)
    distance = haversine_distance(
        original.latitude, original.longitude,
        duplicate.latitude, duplicate.longitude
    )
    
    if distance < 0.1:  # Within 100m, average the locations
        original.latitude = (original.latitude + duplicate.latitude) / 2
        original.longitude = (original.longitude + duplicate.longitude) / 2
    
    # Keep earlier timestamp (first report)
    if duplicate.timestamp < original.timestamp:
        original.timestamp = duplicate.timestamp
    
    return original


# Global tracking
duplicate_reports = {}  # incident_id -> [list of duplicate report timestamps]
duplicate_count_total = 0


def register_duplicate(original_id: str, duplicate_timestamp: datetime):
    """Record a duplicate report for statistics"""
    global duplicate_reports, duplicate_count_total
    
    if original_id not in duplicate_reports:
        duplicate_reports[original_id] = []
    
    duplicate_reports[original_id].append(duplicate_timestamp)
    duplicate_count_total += 1


def get_duplicate_stats() -> dict:
    """Get duplicate detection statistics"""
    return {
        "total_duplicates_detected": duplicate_count_total,
        "incidents_with_duplicates": len(duplicate_reports),
        "duplicate_rate": duplicate_count_total / max(len(duplicate_reports), 1)
    }


def get_incident_duplicates(incident_id: str) -> List[datetime]:
    """Get list of duplicate reports for an incident"""
    return duplicate_reports.get(incident_id, [])


# Delayed report handling
delayed_reports = {}  # incident_id -> delay_seconds


def detect_delayed_report(incident: Incident) -> Tuple[bool, float]:
    """
    Detect if incident report is significantly delayed
    
    Args:
        incident: The incident to check
    
    Returns:
        Tuple of (is_delayed, delay_seconds)
    """
    current_time = datetime.now()
    delay = (current_time - incident.timestamp).total_seconds()
    
    # Consider delayed if > 5 minutes old
    is_delayed = delay > 300
    
    if is_delayed:
        delayed_reports[incident.id] = delay
    
    return is_delayed, delay


def get_delayed_report_stats() -> dict:
    """Get statistics on delayed reports"""
    if not delayed_reports:
        return {
            "total_delayed": 0,
            "average_delay": 0,
            "max_delay": 0
        }
    
    delays = list(delayed_reports.values())
    return {
        "total_delayed": len(delays),
        "average_delay": sum(delays) / len(delays),
        "max_delay": max(delays)
    }


def format_delay_display(delay_seconds: float) -> str:
    """Format delay for display"""
    if delay_seconds < 60:
        return f"{int(delay_seconds)}s"
    elif delay_seconds < 3600:
        return f"{int(delay_seconds / 60)}m"
    else:
        hours = delay_seconds / 3600
        return f"{hours:.1f}h"
