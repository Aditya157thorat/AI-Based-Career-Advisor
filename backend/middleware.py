import os
import jwt
import requests
import base64
import json
from functools import wraps
from flask import request, jsonify, g
from dotenv import load_dotenv
from cryptography.hazmat.primitives import serialization

load_dotenv()

# Global cache for the Public Key (JWKS)
CLERK_PUBLIC_KEY_CACHE = None

def get_clerk_jwks_url():
    """
    Derive the JWKS URL from the Publishable Key.
    """
    pk = os.getenv('NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY')
    if not pk:
        return None
    
    # Format: pk_test_<base64> or pk_live_<base64>
    try:
        parts = pk.split('_')
        if len(parts) < 3:
            return None
        
        # The base64 string is the 3rd part (index 2)
        # It needs to be properly padded for base64 decoding
        b64_str = parts[2]
        padding = len(b64_str) % 4
        if padding:
            b64_str += '=' * (4 - padding)
            
        decoded = base64.b64decode(b64_str).decode('utf-8')
        # The decoded string often ends with a $, remove it
        domain = decoded.rstrip('$')
        
        return f"https://{domain}/.well-known/jwks.json"
    except Exception as e:
        print(f"Error deriving JWKS URL: {e}")
        return None

def get_public_key(kid=None):
    """
    Fetch the public key from the environment (PEM) or Clerk's JWKS endpoint.
    """
    global CLERK_PUBLIC_KEY_CACHE
    
    # 1. Try env variable (Manual PEM)
    pem_key = os.getenv('CLERK_PEM_PUBLIC_KEY')
    if pem_key:
        if '-----BEGIN PUBLIC KEY-----' not in pem_key:
            pem_key = f"-----BEGIN PUBLIC KEY-----\n{pem_key}\n-----END PUBLIC KEY-----"
        return pem_key

    # 2. Try fetching from JWKS
    jwks_url = get_clerk_jwks_url()
    if not jwks_url:
        return None

    try:
        # Simple caching strategy: fetch once
        # In production, you'd want to refresh this periodically or on key rotation
        if CLERK_PUBLIC_KEY_CACHE:
            keys = CLERK_PUBLIC_KEY_CACHE
        else:
            response = requests.get(jwks_url)
            if response.status_code != 200:
                print(f"Failed to fetch JWKS: {response.text}")
                return None
            keys = response.json().get('keys', [])
            CLERK_PUBLIC_KEY_CACHE = keys

        # Find the key matching the kid (Key ID) from the token header
        target_key = None
        if kid:
            for key in keys:
                if key.get('kid') == kid:
                    target_key = key
                    break
        else:
            # Fallback to the first key if no kid provided (rare)
            if keys:
                target_key = keys[0]
        
        if target_key:
             # Convert JWK to PEM using PyJWT algorithms
             # Note: pyjwt >= 2.0 handles JWK to PEM conversion internally if you use jwt.PyJWK
             from jwt import PyJWK
             return PyJWK(target_key).key
             
    except Exception as e:
        print(f"JWKS Fetch Error: {e}")
        return None
        
    return None

def require_auth(f):
    @wraps(f)
    def decorated(*args, **kwargs):
        token = None
        
        if 'Authorization' in request.headers:
            auth_header = request.headers['Authorization']
            if auth_header.startswith('Bearer '):
                token = auth_header.split(" ")[1]
        
        if not token:
            return jsonify({'message': 'Authentication Token is missing!', 'error': 'Unauthorized'}), 401

        try:
            # Decode header to get Key ID (kid)
            header = jwt.get_unverified_header(token)
            kid = header.get('kid')
            
            public_key = get_public_key(kid)
            
            if not public_key:
                 return jsonify({'message': 'Server misconfiguration: Unable to verify public key'}), 500

            decoded_token = jwt.decode(token, public_key, algorithms=["RS256"])
            
            g.user_id = decoded_token.get('sub')
            g.user_token_data = decoded_token
            
        except jwt.ExpiredSignatureError:
            return jsonify({'message': 'Token has expired', 'error': 'Unauthorized'}), 401
        except jwt.InvalidTokenError as e:
            return jsonify({'message': 'Invalid token', 'error': str(e)}), 401
        except Exception as e:
            return jsonify({'message': 'Authentication failed', 'error': str(e)}), 500

        return f(*args, **kwargs)

    return decorated
