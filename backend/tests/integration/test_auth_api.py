def test_health_endpoint(client):
    res = client.get("/health")
    assert res.status_code == 200
    assert res.get_json() == {"status": "ok"}


def test_auth_endpoints_flow(client):
    # Register
    reg_res = client.post(
        "/api/v1/auth/register",
        json={
            "email": "carol@example.com",
            "full_name": "Carol Danvers",
            "password": "Password123!",
        },
    )
    assert reg_res.status_code == 201
    reg_data = reg_res.get_json()
    token = reg_data["access_token"]
    assert token
    assert reg_data["user"]["username"] is None

    # Protected /me without token -> 401
    unauth_res = client.get("/api/v1/auth/me")
    assert unauth_res.status_code == 401

    # Protected /me with Bearer token -> 200
    me_res = client.get(
        "/api/v1/auth/me",
        headers={"Authorization": f"Bearer {token}"},
    )
    assert me_res.status_code == 200
    assert me_res.get_json()["user"]["email"] == "carol@example.com"

    # Login
    login_res = client.post(
        "/api/v1/auth/login",
        json={
            "email": "carol@example.com",
            "password": "Password123!",
        },
    )
    assert login_res.status_code == 200
    assert login_res.get_json()["access_token"]