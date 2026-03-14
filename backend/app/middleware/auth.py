from functools import wraps
from flask import request, g, jsonify
import jwt
import os
from datetime import datetime, timedelta

def require_auth(f):
    """
    Authentication middleware to protect routes
    """
    @wraps(f)
    def decorated_function(*args, **kwargs):
        # Get token from Authorization header
        auth_header = request.headers.get('Authorization')
        
        if not auth_header:
            return jsonify({
                'error': 'Authorization header required',
                'message': 'Please provide a valid token'
            }), 401
        
        try:
            # Extract token from "Bearer <token>" format
            token = auth_header.split(' ')[1] if len(auth_header.split(' ')) > 1 else auth_header
            
            # Decode JWT token (using Clerk's public key or secret)
            # For now, we'll use a simple validation - in production, use Clerk's JWT verification
            jwt_secret = os.getenv('JWT_SECRET_KEY', 'your-secret-key')
            
            try:
                # Decode the token
                payload = jwt.decode(token, jwt_secret, algorithms=['HS256'])
                g.user_id = payload.get('sub') or payload.get('user_id')
                
                if not g.user_id:
                    return jsonify({
                        'error': 'Invalid token',
                        'message': 'User ID not found in token'
                    }), 401
                    
            except jwt.ExpiredSignatureError:
                return jsonify({
                    'error': 'Token expired',
                    'message': 'Please refresh your token'
                }), 401
            except jwt.InvalidTokenError:
                return jsonify({
                    'error': 'Invalid token',
                    'message': 'Please provide a valid token'
                }), 401
            
        except IndexError:
            return jsonify({
                'error': 'Invalid authorization header format',
                'message': 'Expected format: Bearer <token>'
            }), 401
        except Exception as e:
            print(f"Auth middleware error: {str(e)}")
            return jsonify({
                'error': 'Authentication failed',
                'message': 'Unable to verify credentials'
            }), 500
        
        return f(*args, **kwargs)
    
    return decorated_function

def optional_auth(f):
    """
    Optional authentication - sets g.user_id if token is present but doesn't require it
    """
    @wraps(f)
    def decorated_function(*args, **kwargs):
        auth_header = request.headers.get('Authorization')
        
        if auth_header:
            try:
                token = auth_header.split(' ')[1] if len(auth_header.split(' ')) > 1 else auth_header
                jwt_secret = os.getenv('JWT_SECRET_KEY', 'your-secret-key')
                
                payload = jwt.decode(token, jwt_secret, algorithms=['HS256'])
                g.user_id = payload.get('sub') or payload.get('user_id')
                
            except Exception as e:
                print(f"Optional auth error: {str(e)}")
                # Don't return error, just continue without auth
                g.user_id = None
        else:
            g.user_id = None
        
        return f(*args, **kwargs)
    
    return decorated_function
