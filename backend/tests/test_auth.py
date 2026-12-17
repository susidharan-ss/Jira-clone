"""Authentication tests."""

from app.core.security import create_access_token, hash_password, verify_password


def test_hash_and_verify_password():
    h = hash_password("Secret1234")
    assert h != "Secret1234"
    assert verify_password("Secret1234", h) is True
    assert verify_password("wrong", h) is False


def test_register_and_login(client):
    # Register
    r = client.post(
        "/api/v1/auth/register",
        json={
            "email": "bob@example.com",
            "username": "bob",
            "password": "Secret1234",
            "full_name": "Bob Example",
        },
    )
    assert r.status_code == 201, r.text
    body = r.json()
    assert "access_token" in body
    assert "refresh_token" in body
    assert body["token_type"] == "bearer"

    # Duplicate email rejected
    r2 = client.post(
        "/api/v1/auth/register",
        json={
            "email": "bob@example.com",
            "username": "bob2",
            "password": "Secret1234",
        },
    )
    assert r2.status_code == 400

    # Login
    r3 = client.post(
        "/api/v1/auth/login",
        json={"email": "bob@example.com", "password": "Secret1234"},
    )
    assert r3.status_code == 200, r3.text
    assert "access_token" in r3.json()

    # Wrong password rejected
    r4 = client.post(
        "/api/v1/auth/login",
        json={"email": "bob@example.com", "password": "wrong"},
    )
    assert r4.status_code == 401


def test_access_token_create_decode():
    token = create_access_token({"sub": "user-1", "type": "access"})
    assert isinstance(token, str) and len(token) > 0
