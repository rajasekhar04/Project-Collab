#!/bin/bash
echo "🔄 RE-ANALYZING SINGLE PROJECT"
echo "==============================="
echo ""

# Login as contributor
echo "🔑 Logging in..."
TOKEN=$(curl -X POST http://localhost:8000/auth/login \
  -H "Content-Type: application/json" \
  -d '{"username":"contributor_tcs","password":"contributor123"}' -s \
  | python3 -c "import sys,json; print(json.load(sys.stdin)['access_token'])")

if [ -z "$TOKEN" ]; then
    echo "❌ Login failed"
    exit 1
fi

echo "✅ Logged in successfully"
echo ""

# Get first project
echo "📊 Finding a project to analyze..."
PROJECT=$(curl -s http://localhost:8000/projects/ \
  -H "Authorization: Bearer $TOKEN" \
  | python3 -c "import sys,json; data=json.load(sys.stdin); print(json.dumps(data[0])) if len(data) > 0 else print('')")

if [ -z "$PROJECT" ]; then
    echo "❌ No projects found. Create a project first."
    exit 1
fi

PROJECT_ID=$(echo "$PROJECT" | python3 -c "import sys,json; print(json.load(sys.stdin)['id'])")
PROJECT_NAME=$(echo "$PROJECT" | python3 -c "import sys,json; print(json.load(sys.stdin)['name'])")

echo "✅ Found project:"
echo "   ID: $PROJECT_ID"
echo "   Name: $PROJECT_NAME"
echo ""

# Trigger re-analysis
echo "🔄 Starting re-analysis..."
RESPONSE=$(curl -X POST http://localhost:8000/projects/$PROJECT_ID/reanalyze \
  -H "Authorization: Bearer $TOKEN" \
  -s)

echo "✅ Analysis started: $(echo "$RESPONSE" | python3 -c "import sys,json; print(json.load(sys.stdin).get('message', 'Running'))")"
echo ""

# Wait for completion
echo "⏳ Waiting for analysis to complete (20 seconds)..."
for i in {1..20}; do
    echo -n "▓"
    sleep 1
done
echo ""
echo ""

# Check if git_metadata was updated
echo "🔍 Checking if analysis completed..."
PROJECT_DETAIL=$(curl -s http://localhost:8000/projects/$PROJECT_ID \
  -H "Authorization: Bearer $TOKEN")

HAS_METADATA=$(echo "$PROJECT_DETAIL" | python3 -c "
import sys, json
try:
    data = json.load(sys.stdin)
    metadata = data.get('git_metadata')
    if metadata:
        md = json.loads(metadata)
        has_folder = 'folder_structure' in md
        has_apis = 'apis' in md
        has_services = 'microservices' in md
        print(f'yes|{has_folder}|{has_apis}|{has_services}')
    else:
        print('no')
except:
    print('error')
")

IFS='|' read -r HAS_META HAS_FOLDER HAS_APIS HAS_SERVICES <<< "$HAS_METADATA"

if [ "$HAS_META" = "yes" ]; then
    echo "✅ Analysis complete! Enhanced metadata detected:"
    echo ""
    [ "$HAS_FOLDER" = "True" ] && echo "   ✅ Folder Structure: Available" || echo "   ⚠️  Folder Structure: Not available"
    [ "$HAS_APIS" = "True" ] && echo "   ✅ API Detection: Available" || echo "   ⚠️  API Detection: Not available"
    [ "$HAS_SERVICES" = "True" ] && echo "   ✅ Microservices: Available" || echo "   ⚠️  Microservices: Not available"
    echo ""
    echo "🌐 Open in browser: http://localhost:5173/projects/$PROJECT_ID"
    echo "📝 Refresh the page (F5) to see the new analysis!"
else
    echo "⚠️  Analysis may still be processing or failed"
    echo "   Try waiting a bit longer and check backend logs:"
    echo "   tail -f backend_server.log"
fi

echo ""
echo "==============================="
echo "✨ RE-ANALYSIS COMPLETE!"
echo "==============================="

