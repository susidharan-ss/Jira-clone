"""Organization tests."""


def test_create_and_get_organization(client):
    # Register + login to get a token
    client.post(
        "/api/v1/auth/register",
        json={
            "email": "carol@example.com",
            "username": "carol",
            "password": "Secret1234",
            "full_name": "Carol Example",
        },
    )
    login = client.post(
        "/api/v1/auth/login",
        json={"email": "carol@example.com", "password": "Secret1234"},
    )
    token = login.json()["access_token"]
    headers = {"Authorization": f"Bearer {token}"}

    # Create organization
    r = client.post(
        "/api/v1/organizations",
        json={"name": "Acme Corp", "slug": "acme", "description": "A test org"},
        headers=headers,
    )
    assert r.status_code == 201, r.text
    org = r.json()
    assert org["name"] == "Acme Corp"
    assert org["slug"] == "acme"
    assert "id" in org
    assert "created_at" in org

    # Get organization
    r2 = client.get(f"/api/v1/organizations/{org['id']}", headers=headers)
    assert r2.status_code == 200
    assert r2.json()["slug"] == "acme"

    # Not found
    r3 = client.get("/api/v1/organizations/00000000-0000-0000-0000-000000000000", headers=headers)
    assert r3.status_code == 404


def test_create_organization_requires_auth(client):
    r = client.post(
        "/api/v1/organizations",
        json={"name": "No Auth", "slug": "noauth"},
    )
    assert r.status_code == 401
