"""
Simple AI scheduling endpoint that uses OpenAI API directly with strict JSON enforcement.
"""
from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from typing import List, Dict, Any
from openai import OpenAI, AsyncOpenAI
import os
import dotenv
import logging
import json
from openai.types.chat import ChatCompletion

dotenv.load_dotenv()

# Configure logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

# Get OpenAI API key from environment
OPENAI_API_KEY = os.getenv("OPENAI_API_KEY")
if not OPENAI_API_KEY:
    logger.error("OPENAI_API_KEY not found in environment variables")
    raise ValueError("OPENAI_API_KEY not configured")

# Configure OpenAI client
client = AsyncOpenAI(api_key=OPENAI_API_KEY)
logger.info("OpenAI API client configured successfully")

router = APIRouter()

class TimetableRequest(BaseModel):
    students: List[Dict[str, Any]]
    faculty: List[Dict[str, Any]]
    courses: List[Dict[str, Any]]
    rooms: List[Dict[str, Any]]
    preferences: Dict[str, Any]

def validate_timetable_structure(timetable_data: dict) -> bool:
    """Validate that the timetable has the expected structure."""
    if not isinstance(timetable_data, dict):
        return False
    
    if 'days' not in timetable_data:
        return False
    
    if not isinstance(timetable_data['days'], list):
        return False
    
    # Validate each day structure
    for day in timetable_data['days']:
        if not isinstance(day, dict):
            return False
        if 'day' not in day or 'slots' not in day:
            return False
        if not isinstance(day['slots'], list):
            return False
        
        # Validate each slot structure
        for slot in day['slots']:
            if not isinstance(slot, dict):
                return False
            required_fields = ['time', 'course', 'faculty', 'room', 'students']
            if not all(field in slot for field in required_fields):
                return False
            if not isinstance(slot['students'], list):
                return False
    
    return True

@router.post("/test")
async def test_openai_connection():
    """Test OpenAI API connection."""
    try:
        logger.info("=== TESTING OPENAI CONNECTION ===")
        
        if not OPENAI_API_KEY:
            return {"status": "error", "message": "No API key configured"}
        
        logger.info(f"API key present: {OPENAI_API_KEY[:10]}...{OPENAI_API_KEY[-4:]}")
        
        # Simple test call
        response = await client.chat.completions.create(
            model="gpt-4o",
            messages=[
                {"role": "user", "content": "Return only this JSON: {\"test\": \"success\"}"}
            ],
            temperature=0,
            max_tokens=50,
            response_format={"type": "json_object"}
        )
        
        content = response.choices[0].message.content
        logger.info(f"Test response: {content}")
        
        # Try to parse
        result = json.loads(content)
        
        return {
            "status": "success",
            "message": "OpenAI connection working",
            "test_response": result
        }
        
    except Exception as e:
        logger.error(f"Connection test failed: {str(e)}")
        return {
            "status": "error", 
            "message": str(e),
            "type": type(e).__name__
        }

@router.post("/generate")
async def generate_timetable(request: TimetableRequest):
    """Generate timetable using OpenAI API with strict JSON enforcement."""
    try:
        # Log the incoming request with more detail
        logger.info("=== TIMETABLE GENERATION START ===")
        logger.info(f"Students count: {len(request.students)}")
        logger.info(f"Faculty count: {len(request.faculty)}")
        logger.info(f"Courses count: {len(request.courses)}")
        logger.info(f"Rooms count: {len(request.rooms)}")
        logger.info(f"Preferences: {request.preferences}")
        
        # Detailed request data logging
        logger.debug(f"Students: {request.students}")
        logger.debug(f"Faculty: {request.faculty}")
        logger.debug(f"Courses: {request.courses}")
        logger.debug(f"Rooms: {request.rooms}")
        
        # Validate request data with more specific error messages
        if not request.students:
            logger.error("VALIDATION ERROR: No student data provided")
            raise HTTPException(status_code=400, detail="Student data is required")
        if not request.faculty:
            logger.error("VALIDATION ERROR: No faculty data provided")
            raise HTTPException(status_code=400, detail="Faculty data is required")
        if not request.courses:
            logger.error("VALIDATION ERROR: No course data provided")
            raise HTTPException(status_code=400, detail="Course data is required")
        if not request.rooms:
            logger.error("VALIDATION ERROR: No room data provided")
            raise HTTPException(status_code=400, detail="Room data is required")
            
        # Validate API key
        if not OPENAI_API_KEY:
            logger.error("CONFIG ERROR: OpenAI API key not configured")
            raise HTTPException(status_code=500, detail="OpenAI API key not configured")
        
        logger.info(f"API Key present: {'Yes' if OPENAI_API_KEY else 'No'}")
        logger.info(f"API Key length: {len(OPENAI_API_KEY) if OPENAI_API_KEY else 0}")
        
        # Create a more structured prompt with JSON schema
        json_schema = {
            "type": "object",
            "properties": {
                "days": {
                    "type": "array",
                    "items": {
                        "type": "object",
                        "properties": {
                            "day": {"type": "string"},
                            "slots": {
                                "type": "array",
                                "items": {
                                    "type": "object",
                                    "properties": {
                                        "time": {"type": "string"},
                                        "course": {"type": "string"},
                                        "faculty": {"type": "string"},
                                        "room": {"type": "string"},
                                        "students": {
                                            "type": "array",
                                            "items": {"type": "string"}
                                        }
                                    },
                                    "required": ["time", "course", "faculty", "room", "students"]
                                }
                            }
                        },
                        "required": ["day", "slots"]
                    }
                }
            },
            "required": ["days"]
        }
        
        # Prepare simplified prompt for more reliable generation
        prompt = f"""
        Create a weekly class timetable using this data:

        Students: {json.dumps(request.students)}
        Faculty: {json.dumps(request.faculty)}
        Courses: {json.dumps(request.courses)}
        Rooms: {json.dumps(request.rooms)}
        Preferences: {json.dumps(request.preferences)}

        Rules:
        - No scheduling conflicts for faculty or rooms
        - Match room capacity with class size
        - Follow faculty availability

        Return ONLY this JSON structure (no other text):
        {{
          "days": [
            {{
              "day": "Monday",
              "slots": [
                {{
                  "time": "9:00-10:00",
                  "course": "Course Name",
                  "faculty": "Faculty Name", 
                  "room": "Room ID",
                  "students": ["Student1", "Student2"]
                }}
              ]
            }}
          ]
        }}

        Generate for Monday through Friday with realistic time slots."""
        
        # Simplified system message
        system_message = """You are a timetable generator. Output ONLY valid JSON. No explanations, no markdown, no code blocks. Start with { and end with }."""
        
        # Log OpenAI API call details
        logger.info("=== CALLING OPENAI API ===")
        logger.info(f"Model: gpt-4o")
        logger.info(f"Temperature: 0.1")
        logger.info(f"Max tokens: 4000")
        
        try:
            # Call OpenAI API with enhanced parameters for strict JSON
            response = await client.chat.completions.create(
                model="gpt-4o",  # Use latest model for better JSON compliance
                messages=[
                    {"role": "system", "content": system_message}, 
                    {"role": "user", "content": prompt}
                ],
                temperature=0.1,  # Very low temperature for consistent output
                max_tokens=4000,  # Increased for complex timetables
                response_format={"type": "json_object"},  # Enforce JSON output
                seed=42  # For reproducible results
            )
            logger.info("✓ OpenAI API call successful")
            
        except Exception as api_error:
            logger.error(f"❌ OpenAI API call failed: {str(api_error)}")
            logger.error(f"API Error type: {type(api_error)}")
            raise HTTPException(
                status_code=500,
                detail=f"OpenAI API error: {str(api_error)}"
            )
        
        # Extract and validate the generated timetable
        logger.info("=== PROCESSING OPENAI RESPONSE ===")
        
        if not response:
            logger.error("❌ No response object from OpenAI")
            raise HTTPException(status_code=500, detail="No response from OpenAI API")
            
        if not response.choices:
            logger.error("❌ No response choices from OpenAI API")
            logger.error(f"Response object: {response}")
            raise HTTPException(status_code=500, detail="Invalid response from OpenAI API")
        
        logger.info(f"✓ Response choices: {len(response.choices)}")
        
        timetable_response = response.choices[0].message.content
        if not timetable_response:
            logger.error("❌ Empty response content from OpenAI API")
            logger.error(f"Message object: {response.choices[0].message}")
            raise HTTPException(status_code=500, detail="Empty response from OpenAI API")
        
        logger.info(f"✓ Response content length: {len(timetable_response)}")
        logger.info(f"Response preview (first 200 chars): {timetable_response[:200]}...")
        logger.debug(f"Full raw response: {timetable_response}")
        
        try:
            logger.info("=== PARSING JSON ===")
            # Strict JSON parsing without any cleaning
            timetable_json = json.loads(timetable_response)
            logger.info("✓ JSON parsed successfully")
            logger.info(f"JSON type: {type(timetable_json)}")
            logger.info(f"JSON keys: {list(timetable_json.keys()) if isinstance(timetable_json, dict) else 'Not a dict'}")
            
            # Check if it's an error response
            if isinstance(timetable_json, dict) and "error" in timetable_json:
                logger.error(f"❌ Timetable generation failed: {timetable_json}")
                raise HTTPException(
                    status_code=400,
                    detail=f"Timetable generation failed: {timetable_json.get('reason', 'Unknown error')}"
                )
            
            # Validate the timetable structure
            logger.info("=== VALIDATING STRUCTURE ===")
            if not validate_timetable_structure(timetable_json):
                logger.error("❌ Generated timetable does not match expected structure")
                logger.error(f"Actual structure: {json.dumps(timetable_json, indent=2)[:500]}...")
                
                # Try to provide more specific error information
                structure_issues = []
                if not isinstance(timetable_json, dict):
                    structure_issues.append("Root is not an object")
                elif 'days' not in timetable_json:
                    structure_issues.append("Missing 'days' key")
                elif not isinstance(timetable_json['days'], list):
                    structure_issues.append("'days' is not an array")
                else:
                    for i, day in enumerate(timetable_json['days']):
                        if not isinstance(day, dict):
                            structure_issues.append(f"Day {i} is not an object")
                        elif 'day' not in day or 'slots' not in day:
                            structure_issues.append(f"Day {i} missing required keys")
                
                raise HTTPException(
                    status_code=500,
                    detail=f"Invalid timetable structure: {', '.join(structure_issues)}"
                )
            
            logger.info("✓ Structure validation passed")
            
            # Additional validation: ensure we have data for all weekdays
            expected_days = {"Monday", "Tuesday", "Wednesday", "Thursday", "Friday"}
            actual_days = {day["day"] for day in timetable_json["days"]}
            
            if not expected_days.issubset(actual_days):
                missing_days = expected_days - actual_days
                logger.warning(f"Missing days in timetable: {missing_days}")
            
            # Log success
            logger.info("Successfully generated and validated timetable")
            logger.debug(f"Generated timetable structure: {len(timetable_json['days'])} days with {sum(len(day['slots']) for day in timetable_json['days'])} total slots")
            
            return {
                "status": "success",
                "message": "Timetable generated successfully",
                "timetable": timetable_json,
                "metadata": {
                    "total_days": len(timetable_json["days"]),
                    "total_slots": sum(len(day["slots"]) for day in timetable_json["days"]),
                    "generated_at": "2025-09-23"  # You might want to use datetime.now()
                }
            }
            
        except json.JSONDecodeError as je:
            logger.error(f"❌ JSON DECODE ERROR: {str(je)}")
            logger.error(f"Error position: line {je.lineno}, column {je.colno}")
            logger.error(f"Raw response causing error: {repr(timetable_response)}")
            
            # Try to identify the issue
            if timetable_response.strip().startswith('```'):
                logger.error("Response contains markdown code blocks")
            elif not timetable_response.strip().startswith('{'):
                logger.error("Response doesn't start with JSON object")
            elif not timetable_response.strip().endswith('}'):
                logger.error("Response doesn't end with JSON object")
                
            raise HTTPException(
                status_code=500, 
                detail=f"OpenAI returned invalid JSON: {str(je)}"
            )
    
    except HTTPException as he:
        logger.error(f"❌ HTTP Exception: {he.detail}")
        # Re-raise HTTP exceptions
        raise he
    except Exception as e:
        logger.error(f"❌ UNEXPECTED ERROR: {str(e)}")
        logger.error(f"Error type: {type(e)}")
        import traceback
        logger.error(f"Full traceback: {traceback.format_exc()}")
        raise HTTPException(
            status_code=500,
            detail=f"Failed to generate timetable: {str(e)}"
        )