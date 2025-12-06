# Test script to verify pipeline works with Jwara
import sys
import json

# Add to path
sys.path.insert(0, 'python_agents')

from ayush_app.agents.tools import deterministic_lookup

# Test the lookup
test_terms = ["Jwara", "jwara", "Vataja Jwara", "Aadhyavata"]

for term in test_terms:
    print(f"\n=== Testing: {term} ===")
    result = deterministic_lookup(term)
    if result:
        print(f"✅ Found!")
        print(f"   Primary: {result['primary']}")
        print(f"   Matches: {len(result['matches'])}")
        print(f"   Needs Review: {result['needs_review']}")
    else:
        print("❌ Not found")
