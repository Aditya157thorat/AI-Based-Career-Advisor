import logging
import os
from datetime import datetime

def setup_logger(name, level=logging.INFO):
    """Setup a structured logger for the application"""
    
    # Create logger
    logger = logging.getLogger(name)
    logger.setLevel(level)
    
    # Avoid duplicate handlers
    if logger.handlers:
        return logger
    
    # Create console handler
    console_handler = logging.StreamHandler()
    console_handler.setLevel(level)
    
    # Create file handler for production
    if os.getenv('FLASK_ENV') == 'production':
        file_handler = logging.FileHandler('logs/app.log')
        file_handler.setLevel(level)
    
    # Create formatter
    formatter = logging.Formatter(
        '%(asctime)s - %(name)s - %(levelname)s - %(message)s'
    )
    console_handler.setFormatter(formatter)
    
    if os.getenv('FLASK_ENV') == 'production':
        file_handler.setFormatter(formatter)
        logger.addHandler(file_handler)
    
    # Add console handler
    logger.addHandler(console_handler)
    
    return logger

def log_api_request(logger, method, endpoint, user_id=None, status_code=None):
    """Log API requests with structured format"""
    log_data = {
        'timestamp': datetime.utcnow().isoformat(),
        'method': method,
        'endpoint': endpoint,
        'user_id': user_id,
        'status_code': status_code
    }
    logger.info(f"API Request: {log_data}")

def log_error(logger, error, context=None):
    """Log errors with context"""
    log_data = {
        'timestamp': datetime.utcnow().isoformat(),
        'error': str(error),
        'context': context
    }
    logger.error(f"Error: {log_data}")
