from fastapi.testclient import TestClient
from starlette import status

from app.main import create_app


def test_openapi_schema_is_available() -> None:
    client = TestClient(create_app())
    response = client.get("/openapi.json")
    assert response.status_code == status.HTTP_200_OK
    assert response.json()["info"]["title"] == "Task Management API"
