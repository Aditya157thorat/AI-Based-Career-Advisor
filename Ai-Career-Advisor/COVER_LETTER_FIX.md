# Cover Letter Generator - Fix Instructions

## Problem Identified
The Cover Letter Generator fails with "Invalid OpenRouter API key" error because the API key in the environment files is either invalid, expired, or missing.

## Solution Steps

### 1. Get a Valid OpenRouter API Key
1. Visit [OpenRouter.ai](https://openrouter.ai/keys)
2. Sign up or log in to your account
3. Generate a new API key
4. Copy the API key (it should start with `sk-or-v1-`)

### 2. Update Backend Environment
1. Open `backend/.env`
2. Replace `YOUR_VALID_OPENROUTER_API_KEY_HERE` with your actual API key:
   ```
   OPENROUTER_API_KEY=sk-or-v1-your-actual-api-key-here
   ```

### 3. Update Frontend Environment
1. Open `ai-advisor-project/.env.local`
2. Replace `YOUR_VALID_OPENROUTER_API_KEY_HERE` with your actual API key:
   ```
   OPENROUTER_API_KEY=sk-or-v1-your-actual-api-key-here
   ```

### 4. Restart Services
1. Stop the backend server (Ctrl+C if running)
2. Restart the backend:
   ```bash
   cd backend
   python app.py
   ```
3. Restart the Next.js frontend:
   ```bash
   cd ai-advisor-project
   npm run dev
   ```

### 5. Test the API Key
Run the test script to verify your API key works:
```bash
cd backend
python test_api_key.py
```

### 6. Test Cover Letter Generation
1. Visit `http://localhost:3000/cover-letter`
2. Fill in the form:
   - Job Title: Software Engineer
   - Company Name: Microsoft
   - Job Description: Develop software applications and work with cross-functional teams
3. Click "Generate Cover Letter"
4. Should receive an AI-generated cover letter

## Error Messages You Might See

### Before Fix
- "Invalid OpenRouter API key"
- "OpenRouter API key not configured"

### After Fix (if API key is valid)
- "Cover letter generated successfully!"
- AI-generated cover letter content

### After Fix (if API key is invalid/expired)
- "Invalid OpenRouter API key. Please check your API key at https://openrouter.ai/keys"

## Troubleshooting

### API Key Issues
- **401 Unauthorized**: API key is invalid or expired
- **402 Payment Required**: Insufficient credits in your OpenRouter account
- **429 Too Many Requests**: Rate limit exceeded, wait and try again

### Server Issues
- **Connection refused**: Backend server not running
- **Timeout**: Request took too long, try again

### Frontend Issues
- **Network error**: Check internet connection
- **CORS error**: Backend CORS configuration issue

## File Locations
- Backend API: `backend/app.py`
- Cover Letter Service: `backend/services/cover_letter_service.py`
- Frontend Page: `ai-advisor-project/app/(main)/cover-letter/page.jsx`
- Frontend API Route: `ai-advisor-project/app/api/generate-cover-letter/route.js`
- Test Script: `backend/test_api_key.py`

## Environment Variables Required
```
# Backend (.env)
OPENROUTER_API_KEY=sk-or-v1-your-actual-api-key-here

# Frontend (.env.local)
OPENROUTER_API_KEY=sk-or-v1-your-actual-api-key-here
```

## Expected Flow
1. User fills form on frontend
2. Frontend sends request to `/api/generate-cover-letter`
3. Next.js API route forwards request to backend
4. Backend validates input and calls OpenRouter API
5. OpenRouter returns AI-generated cover letter
6. Backend returns cover letter to frontend
7. Frontend displays the generated letter

## Success Criteria
✅ API key is valid and accepted by OpenRouter
✅ Backend successfully generates AI cover letters
✅ Frontend displays AI-generated content (not fallback)
✅ No "Invalid OpenRouter API key" errors
✅ User can copy and use generated cover letters
