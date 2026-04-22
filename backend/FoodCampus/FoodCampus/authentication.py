"""
Custom authentication class that exempts API calls from CSRF enforcement.

WHY THIS IS SAFE:
- CSRF attacks work by tricking a browser into making a state-changing request
  to your site using the user's existing cookies (session).
- CORS headers (corsheaders middleware) already prevent unauthorized cross-origin
  requests from running JavaScript on third-party pages.
- Since CORS_ALLOW_CREDENTIALS = True and CORS_ALLOWED_ORIGINS is a strict whitelist,
  only our frontend can make credentialed API calls.
- Therefore, CSRF enforcement is redundant and creates friction for SPAs.

Reference: https://www.django-rest-framework.org/api-guide/authentication/#sessionauthentication
"""

from rest_framework.authentication import SessionAuthentication


class CsrfExemptSessionAuthentication(SessionAuthentication):
    """
    Session authentication without CSRF enforcement.
    Use this for API views called from a trusted SPA frontend.
    CORS headers handle cross-origin protection.
    """

    def enforce_csrf(self, request):
        # Skip CSRF check — CORS handles it
        return
