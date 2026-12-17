"""RBAC tests."""


def test_roles_and_permissions_crud(client):
    # Register + login
    client.post(
        "/api/v1/auth/register",
        json={
            "email": "dave@example.com",
            "username": "dave",
            "password": "Secret1234",
        },
    )
    login = client.post(
        "/api/v1/auth/login",
        json={"email": "dave@example.com", "password": "Secret1234"},
    )
    token = login.json()["access_token"]
    headers = {"Authorization": f"Bearer {token}"}

    # List roles (empty initially)
    r = client.get("/api/v1/roles", headers=headers)
    assert r.status_code == 200

    # Create a role with a permission
    r2 = client.post(
        "/api/v1/roles",
        json={"name": "Tester", "scope": "project", "permission_keys": ["issue:create"]},
        headers=headers,
    )
    assert r2.status_code == 201, r2.text
    role = r2.json()
    assert role["name"] == "Tester"

    # List permissions (mounted under /roles prefix)
    r3 = client.get("/api/v1/roles/permissions", headers=headers)
    assert r3.status_code == 200
