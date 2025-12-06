#!/usr/bin/env python3
"""
Python wrapper script for LangGraph pipeline
This script is called by Node.js backend to execute the AI agent pipeline

Usage:
  python run_pipeline.py

Input (via stdin):
  JSON object with: { "raw_text": "...", "patient_ref": "...", "auto_push": bool }

Output (via stdout):
  JSON object with pipeline result
"""

import sys
import json
import os
from pathlib import Path

# Fix Windows Unicode encoding issues
if sys.platform == "win32":
    import codecs
    sys.stdout = codecs.getwriter("utf-8")(sys.stdout.detach())
    sys.stderr = codecs.getwriter("utf-8")(sys.stderr.detach())

# Add the agents directory to Python path
AGENTS_DIR = Path(__file__).resolve().parent / "ayush_app" / "agents"
sys.path.insert(0, str(AGENTS_DIR.parent.parent))

def main():
    try:
        # Read input from stdin
        input_data = sys.stdin.read()
        
        if not input_data:
            print(json.dumps({"error": "No input provided"}), file=sys.stderr)
            sys.exit(1)
        
        # Parse JSON input
        try:
            params = json.loads(input_data)
        except json.JSONDecodeError as e:
            print(json.dumps({"error": f"Invalid JSON input: {str(e)}"}), file=sys.stderr)
            sys.exit(1)
        
        # Extract parameters
        raw_text = params.get("raw_text")
        patient_ref = params.get("patient_ref", "Patient/example")
        auto_push = params.get("auto_push", False)
        
        if not raw_text:
            print(json.dumps({"error": "raw_text is required"}), file=sys.stderr)
            sys.exit(1)
        
        # Import and run the pipeline
        from ayush_app.agents.langgraph_pipeline import LangGraphAYUSHPipeline
        
        # Initialize pipeline
        pipeline = LangGraphAYUSHPipeline()
        
        # Run pipeline
        result = pipeline.run(
            raw_text=raw_text,
            patient_ref=patient_ref,
            auto_push=auto_push
        )
        
        # Output result as JSON to stdout
        print(json.dumps(result), flush=True)
        sys.exit(0)
        
    except Exception as e:
        import traceback
        error_info = {
            "error": str(e),
            "traceback": traceback.format_exc(),
            "ayush_term": raw_text[:50] if raw_text else "Unknown",
            "best": {"code": "UNK", "title": "Error"},
            "confidence": 0.0,
            "reason": f"Pipeline failed: {str(e)}",
            "needs_human_review": True
        }
        print(json.dumps(error_info), file=sys.stderr)
        sys.exit(1)

if __name__ == "__main__":
    main()
