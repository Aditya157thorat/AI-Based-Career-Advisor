@echo off
echo Setting up Backend...

cd backend
if not exist "venv" (
    echo Creating virtual environment...
    python -m venv venv
)

echo Activating virtual environment...
call venv\Scripts\activate

echo Installing dependencies...
pip install -r requirements.txt

echo.
echo Setup complete! 
echo.
echo [IMPORTANT] Configuration:
echo 1. Open 'backend\.env' (create it if missing)
echo 2. Add: OPENROUTER_API_KEY=your_openrouter_key
echo 3. Add: CLERK_PEM_PUBLIC_KEY=your_clerk_pem_public_key
echo.
echo To run the server:
echo 1. cd backend
echo 2. venv\Scripts\activate
echo 3. python app.py
echo.
pause
