"""A small client for the NASGA Scores API. Needs: pip install requests"""
import os
import time

import requests

BASE_URL = os.environ.get("NASGA_API_URL", "https://nasgascores.com")


class NasgaError(Exception):
    def __init__(self, status, message, body=None, request_id=None):
        super().__init__(f"{status}: {message}" + (f" (request {request_id})" if request_id else ""))
        self.status = status
        self.body = body if isinstance(body, dict) else {}
        self.request_id = request_id


_session = requests.Session()
if os.environ.get("NASGA_API_KEY"):
    _session.headers["X-Api-Key"] = os.environ["NASGA_API_KEY"]


def _call(method, path, params=None, body=None):
    # Only a GET is safe to repeat: a repeated POST could create a second game.
    attempts = 3 if method == "GET" else 1
    for attempt in range(1, attempts + 1):
        res = _session.request(method, BASE_URL + path, params=params, json=body, timeout=60)
        if (res.status_code == 429 or res.status_code >= 500) and attempt < attempts:
            wait = res.headers.get("Retry-After", "")
            time.sleep(int(wait) if wait.isdigit() else 2 ** attempt)
            continue
        break

    try:
        data = res.json()
    except ValueError:
        data = None
    request_id = res.headers.get("X-Request-Id")
    if not res.ok:
        message = data.get("message") if isinstance(data, dict) else None
        raise NasgaError(res.status_code, message or res.reason, data, request_id)
    if data is None:
        raise NasgaError(res.status_code, f"{path} didn't answer with JSON. Is the path right?", None, request_id)
    return data


def get(path, **params):
    return _call("GET", path, params=params)


def post(path, body):
    return _call("POST", path, body=body)


def put(path, body):
    return _call("PUT", path, body=body)
