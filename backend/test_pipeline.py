import sys
import json
import os
from pathlib import Path
from dotenv import load_dotenv

sys.path.insert(0, 'python_agents')

# Load environment variables from .env file
ENV_PATH = Path(__file__).resolve().parent.parent / ".env"
if ENV_PATH.exists():
    load_dotenv(ENV_PATH)
else:
    load_dotenv()

# Verify required environment variables are set
required_vars = ['GROQ_API_KEY', 'ICD_CLIENT_ID', 'ICD_CLIENT_SECRET']
missing_vars = [var for var in required_vars if not os.getenv(var)]
if missing_vars:
    print(f"Warning: Missing environment variables: {', '.join(missing_vars)}")
    print("Please ensure these are set in your .env file")

# Test the full pipeline
from ayush_app.agents.langgraph_pipeline import LangGraphAYUSHPipeline

print("=== Testing Pipeline ===\n")

pipeline = LangGraphAYUSHPipeline()

# Test with a simple term
test_term = "Jwara"
print(f"Testing with: {test_term}\n")

try:
    result = pipeline.run(
        raw_text=test_term,
        patient_ref="Patient/test",
        auto_push=False
    )
    
    print("\n=== PIPELINE RESULT ===")
    print(json.dumps(result, indent=2))
    
except Exception as e:
    print(f"Error: {e}")
    import traceback
    traceback.print_exc()
