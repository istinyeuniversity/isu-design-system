# Shared pages: 503 (maintenance), 404, 403, 500

Self-contained pages in `node_modules/isu-design-system/dist/` (also
resolvable as `isu-design-system/<file>`):

| File | Status | When | Actions |
|---|---|---|---|
| `503.html` | 503 | maintenance: app is down, deploying or rebuilding | reloads itself every 30 s, "Şimdi dene" |
| `404.html` | 404 | the address does not exist | home (`/`), back |
| `403.html` | 403 | the user may not see the page | home (`/`), back |
| `500.html` | 500 | unexpected server error | try again, home (`/`) |

- One file each: fonts, logo and favicon are inlined, no network requests. They
  work when the app, its assets and the internet are all unreachable.
- Under a strict CSP, `img-src` must allow `data:`; otherwise the browser blocks
  the embedded favicon.
- Turkish or English from the browser language; theme from the saved ISU preference, falling back to the OS.
- Generic text, no app name: the same files serve every app. Do not edit the
  copies in `node_modules`; ask for a change in the design system instead.
- "Home" links to `/`. "Back" is hidden when there is no page to go back to.
- `maintenance.html` is the 2.8 name of `503.html` (same file). Deprecated,
  removed in a later major release: use `503.html` in new setups.

Keep the real status code when serving a page (503/404/403/500): search
engines, monitoring and API clients rely on it.

## Serving them

The maintenance page (`503.html`) must be served by something that stays up while the app
is down, usually the reverse proxy. Copy the files there as part of the
deploy, e.g. `cp node_modules/isu-design-system/dist/{503,404,403,500}.html deploy/nginx/`.

nginx example: maintenance page when the upstream is unreachable, error
pages for the app's own 404/403/500 answers.

```nginx
location / {
    proxy_pass http://app:8000;
    proxy_intercept_errors on;
    error_page 502 503 504 =503 /503.html;
    error_page 404 /404.html;
    error_page 403 /403.html;
    error_page 500 /500.html;
}

location ~ ^/(404|403|500)\.html$ {
    root /usr/share/nginx/isu;   # folder holding the pages
    internal;
    add_header Cache-Control "no-store" always;
}

location = /503.html {
    root /usr/share/nginx/isu;
    internal;
    add_header Retry-After 30 always;
    add_header Cache-Control "no-store" always;
}
```

- `proxy_intercept_errors on` replaces every 404/403/500 the app returns,
  including JSON errors of an API. Put API routes in their own `location`
  without it (connection failures there still need only the 502/503/504 line).
- For a planned maintenance window, return 503 for everything
  (`return 503;` inside `location /`, keeping the `error_page 503` line).

Static hosting or a CDN: upload the files and point the host's custom error
page settings (503, 404, 403, 500) at them.

## From the app instead of the proxy

When the app renders its own error responses, return the file's content with
the status code. Read it once at startup; do not run it through a template
engine.

```python
# Django: urls.py
from pathlib import Path
from django.conf import settings
from django.http import HttpResponse

PAGES = Path(settings.BASE_DIR) / "node_modules/isu-design-system/dist"
NOT_FOUND = (PAGES / "404.html").read_text()

def page_not_found(request, exception):
    return HttpResponse(NOT_FOUND, status=404)

handler404 = page_not_found   # same for handler403 / handler500
```

```python
# FastAPI: HTML error page for browser requests, JSON for the API
from fastapi.responses import HTMLResponse, JSONResponse
from starlette.exceptions import HTTPException

PAGES = {code: (PAGES_DIR / f"{code}.html").read_text() for code in (404, 403, 500)}

@app.exception_handler(HTTPException)
async def http_error(request, exc):
    if exc.status_code in PAGES and "text/html" in request.headers.get("accept", ""):
        return HTMLResponse(PAGES[exc.status_code], status_code=exc.status_code)
    return JSONResponse({"detail": exc.detail}, status_code=exc.status_code)
```

Single-page apps: the server answers every route with
`index.html`, so a missing route is the router's job. Build that screen
inside the app with `isu-*` classes (`isu-empty-state`, see
[classes.md](classes.md)); use `500.html` / `503.html` for server and
proxy failures.
