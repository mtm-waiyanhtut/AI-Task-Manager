from pathlib import Path

from flask import Blueprint, Response, render_template_string

docs_bp = Blueprint("docs", __name__)

OPENAPI_SPEC_PATH = Path(__file__).resolve().parents[4] / "docs" / "api" / "openapi.yaml"

SWAGGER_UI_HTML = """<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>AI-Task-Manager API Docs</title>
    <link
      rel="stylesheet"
      href="https://unpkg.com/swagger-ui-dist@5/swagger-ui.css"
    />
  </head>
  <body>
    <div id="swagger-ui"></div>
    <script src="https://unpkg.com/swagger-ui-dist@5/swagger-ui-bundle.js"></script>
    <script>
      window.onload = () => {
        window.ui = SwaggerUIBundle({
          url: "/api/v1/openapi.yaml",
          dom_id: "#swagger-ui",
          persistAuthorization: true,
        });
      };
    </script>
  </body>
</html>
"""


@docs_bp.get("/openapi.yaml")
def get_openapi_spec() -> Response:
    spec_text = OPENAPI_SPEC_PATH.read_text(encoding="utf-8")
    return Response(spec_text, mimetype="application/yaml")


@docs_bp.get("/docs")
def get_swagger_ui() -> Response:
    return Response(render_template_string(SWAGGER_UI_HTML), mimetype="text/html")