"""
Network Degradation Simulator
Simulates 5G network conditions: good, degraded, offline
"""

import asyncio
from typing import Literal

# Global network state
NETWORK_MODE: Literal["good", "degraded", "offline"] = "good"

# Queue to store incidents during offline mode
offline_queue: list = []


async def apply_network_delay():
    """
    Apply artificial delay based on current network mode
    Simulates 5G network degradation
    """
    if NETWORK_MODE == "degraded":
        # Simulate 2-second delay due to poor network conditions
        print("⚠️ Network degraded - applying 2s delay...")
        await asyncio.sleep(2)
    elif NETWORK_MODE == "offline":
        # In offline mode, operations should be blocked
        print("❌ Network offline - operation blocked")
        pass


def set_network_mode(mode: str):
    """
    Update global network mode
    
    Args:
        mode: "good", "degraded", or "offline"
    """
    global NETWORK_MODE
    
    valid_modes = ["good", "degraded", "offline"]
    if mode in valid_modes:
        NETWORK_MODE = mode
        return True
    return False


def get_network_mode() -> str:
    """Get current network mode"""
    return NETWORK_MODE


def is_network_available() -> bool:
    """Check if network is available for transmission"""
    return NETWORK_MODE != "offline"


def queue_for_offline(data: dict):
    """
    Store data in offline queue
    Used when network is unavailable
    
    Args:
        data: Dictionary containing incident or update data
    """
    offline_queue.append(data)


def get_offline_queue() -> list:
    """
    Retrieve all queued items
    Used when network is restored
    
    Returns:
        List of queued data items
    """
    return offline_queue.copy()


def clear_offline_queue():
    """Clear the offline queue after successful sync"""
    global offline_queue
    offline_queue = []


# TODO: Future enhancements
# - Network slicing simulation (priority channels)
# - Bandwidth-based update throttling
# - Packet loss simulation
# - Jitter and latency variation
# - 5G vs 4G fallback logic
