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


# ---------------------------------------------------------------- sign-up

SIGNUP = "/api/v1/auth/signup"
GOOD = {"email": "new.user@example.com", "password": "Sup3rSecretPw"}


def _user_rows(email):
    from sqlalchemy import func
    from app.core.database import SessionLocal
    from app.models.user import User

    db = SessionLocal()
    try:
        return db.query(User).filter(func.lower(User.email) == email.lower()).all()
    finally:
        db.expunge_all()
        db.close()


def test_signup_success_and_login(client):
    r = client.post(SIGNUP, json=GOOD)
    assert r.status_code == 202, r.text
    assert set(r.json()) == {"message"}
    assert GOOD["password"] not in r.text
    r2 = client.post("/api/v1/auth/login", json=GOOD)
    assert r2.status_code == 200, r2.text


def test_login_email_is_case_and_space_insensitive(client):
    creds = {"email": "login.case@example.com", "password": "Sup3rSecretPw"}
    assert client.post(SIGNUP, json=creds).status_code == 202
    r = client.post(
        "/api/v1/auth/login",
        json={"email": "  Login.Case@Example.COM ", "password": creds["password"]},
    )
    assert r.status_code == 200, r.text
    assert r.json()["access_token"]


def test_login_wrong_password_and_unknown_email(client):
    creds = {"email": "login.bad@example.com", "password": "Sup3rSecretPw"}
    assert client.post(SIGNUP, json=creds).status_code == 202
    bad = client.post(
        "/api/v1/auth/login", json={"email": creds["email"], "password": "WrongPass123"}
    )
    assert bad.status_code == 401
    unknown = client.post(
        "/api/v1/auth/login",
        json={"email": "nobody.here@example.com", "password": creds["password"]},
    )
    assert unknown.status_code == 401


def test_signup_normalises_email(client):
    r = client.post(SIGNUP, json={"email": "  Mixed.Case@Example.COM ", "password": GOOD["password"]})
    assert r.status_code == 202
    rows = _user_rows("mixed.case@example.com")
    assert len(rows) == 1 and rows[0].email == "mixed.case@example.com"


def test_signup_duplicate_email_is_generic(client):
    first = client.post(SIGNUP, json=GOOD)
    second = client.post(SIGNUP, json={"email": "NEW.User@example.com", "password": "AnotherPass123"})
    assert second.status_code == first.status_code == 202
    assert second.json() == first.json()
    assert len(_user_rows(GOOD["email"])) == 1
    # Original password still works; the duplicate attempt did not overwrite it.
    assert client.post("/api/v1/auth/login", json=GOOD).status_code == 200


def test_signup_db_rejects_case_duplicates():
    import pytest
    from sqlalchemy.exc import IntegrityError
    from app.core.database import SessionLocal
    from app.models.user import User

    db = SessionLocal()
    try:
        db.add(User(email="dup@example.com", username="dup1", password_hash="x"))
        db.commit()
        db.add(User(email="DUP@example.com", username="dup2", password_hash="x"))
        with pytest.raises(IntegrityError):
            db.commit()
    finally:
        db.rollback()
        db.close()


import pytest  # noqa: E402


@pytest.mark.parametrize("email", ["not-an-email", "a@b", "", "two@@example.com"])
def test_signup_invalid_email(client, email):
    r = client.post(SIGNUP, json={"email": email, "password": GOOD["password"]})
    assert r.status_code == 422


@pytest.mark.parametrize(
    "password",
    ["short1", "onlyletterslong", "12345678901234", "Password123", "PASSWORD1234"],
)
def test_signup_weak_password(client, password):
    r = client.post(SIGNUP, json={"email": GOOD["email"], "password": password})
    assert r.status_code == 422
    assert password not in r.text  # validation errors must not echo the input
    assert _user_rows(GOOD["email"]) == []


def test_signup_over_long_input(client):
    r = client.post(SIGNUP, json={"email": GOOD["email"], "password": "a1" * 40})
    assert r.status_code == 422
    long_email = ("a" * 250) + "@example.com"
    r = client.post(SIGNUP, json={"email": long_email, "password": GOOD["password"]})
    assert r.status_code == 422
    r = client.post(SIGNUP, content=b'{"email":"x@example.com","password":"' + b"a1" * 5000 + b'"}',
                    headers={"Content-Type": "application/json"})
    assert r.status_code == 413


def test_signup_rejects_unknown_fields(client):
    r = client.post(SIGNUP, json={**GOOD, "is_superuser": True})
    assert r.status_code == 422


def test_signup_password_is_hashed(client):
    client.post(SIGNUP, json=GOOD)
    (user,) = _user_rows(GOOD["email"])
    assert user.password_hash != GOOD["password"]
    assert GOOD["password"] not in user.password_hash
    assert user.password_hash.startswith("$2")
    assert verify_password(GOOD["password"], user.password_hash)


def test_signup_does_not_log_secrets(client, caplog):
    import logging

    with caplog.at_level(logging.DEBUG):
        client.post(SIGNUP, json=GOOD)
        client.post(SIGNUP, json={"email": GOOD["email"], "password": "weak"})
    assert GOOD["password"] not in caplog.text
    assert GOOD["email"] not in caplog.text


def test_signup_rate_limit_per_email(client):
    from app.core.config import settings

    for _ in range(settings.SIGNUP_RATE_LIMIT_PER_EMAIL):
        assert client.post(SIGNUP, json=GOOD).status_code == 202
    r = client.post(SIGNUP, json=GOOD)
    assert r.status_code == 429
    assert "Retry-After" in r.headers
    # A different email from the same IP is still allowed.
    assert client.post(SIGNUP, json={**GOOD, "email": "other@example.com"}).status_code == 202


def test_signup_rate_limit_per_ip(client):
    from app.core.config import settings

    for i in range(settings.SIGNUP_RATE_LIMIT_PER_IP):
        r = client.post(SIGNUP, json={**GOOD, "email": f"user{i}@example.com"})
        assert r.status_code == 202
    r = client.post(SIGNUP, json={**GOOD, "email": "one.more@example.com"})
    assert r.status_code == 429


# ------------------------------------------------------- password recovery

RECOVERY = "/api/v1/auth/password-recovery"


def _tokens_for(email):
    from sqlalchemy import func
    from app.core.database import SessionLocal
    from app.models.password_reset_token import PasswordResetToken
    from app.models.user import User

    db = SessionLocal()
    try:
        rows = (
            db.query(PasswordResetToken)
            .join(User, User.id == PasswordResetToken.user_id)
            .filter(func.lower(User.email) == email.lower())
            .order_by(PasswordResetToken.created_at, PasswordResetToken.id)
            .all()
        )
        db.expunge_all()
        return rows
    finally:
        db.close()


@pytest.fixture
def captured_tokens(monkeypatch):
    import app.services.auth as auth_service

    sent = []
    monkeypatch.setattr(auth_service, "deliver_recovery_token", lambda user, token: sent.append(token))
    return sent


def test_recovery_response_is_identical_for_known_and_unknown(client, captured_tokens):
    client.post(SIGNUP, json=GOOD)
    known = client.post(RECOVERY, json={"email": GOOD["email"]})
    unknown = client.post(RECOVERY, json={"email": "nobody@example.com"})
    assert known.status_code == unknown.status_code == 200
    assert known.json() == unknown.json()
    assert len(captured_tokens) == 1
    assert _tokens_for("nobody@example.com") == []


def test_recovery_normalises_email_and_stores_only_hash(client, captured_tokens):
    import hashlib
    from datetime import datetime, timedelta, timezone

    client.post(SIGNUP, json=GOOD)
    r = client.post(RECOVERY, json={"email": "  NEW.User@Example.COM "})
    assert r.status_code == 200
    (token,) = captured_tokens
    assert len(token) >= 43  # 32 random bytes, url-safe base64
    (row,) = _tokens_for(GOOD["email"])
    assert row.token_hash == hashlib.sha256(token.encode()).hexdigest()
    assert token not in row.token_hash and row.used_at is None
    remaining = row.expires_at - datetime.now(timezone.utc)
    assert timedelta(minutes=29) < remaining <= timedelta(minutes=30)
    assert token not in r.text


def test_recovery_new_token_invalidates_older(client, captured_tokens):
    client.post(SIGNUP, json=GOOD)
    client.post(RECOVERY, json={"email": GOOD["email"]})
    client.post(RECOVERY, json={"email": GOOD["email"]})
    rows = _tokens_for(GOOD["email"])
    assert len(rows) == 2
    assert sorted(r.used_at is not None for r in rows) == [False, True]
    assert captured_tokens[0] != captured_tokens[1]


@pytest.mark.parametrize("body", [{}, {"email": "not-an-email"}, {"email": "a@b.co", "x": 1}])
def test_recovery_rejects_bad_payload(client, body):
    assert client.post(RECOVERY, json=body).status_code == 422


def test_recovery_does_not_log_token_or_email(client, caplog, captured_tokens):
    import logging

    client.post(SIGNUP, json=GOOD)
    with caplog.at_level(logging.DEBUG):
        client.post(RECOVERY, json={"email": GOOD["email"]})
    assert captured_tokens[0] not in caplog.text
    assert GOOD["email"] not in caplog.text


def test_recovery_rate_limit_applies_to_unknown_email_too(client):
    from app.core.config import settings

    for _ in range(settings.RECOVERY_RATE_LIMIT_PER_EMAIL):
        assert client.post(RECOVERY, json={"email": "ghost@example.com"}).status_code == 200
    r = client.post(RECOVERY, json={"email": "ghost@example.com"})
    assert r.status_code == 429
    assert "Retry-After" in r.headers


def _preflight(client, origin):
    return client.options(
        "/api/v1/auth/signup",
        headers={
            "Origin": origin,
            "Access-Control-Request-Method": "POST",
            "Access-Control-Request-Headers": "content-type",
        },
    )


def test_signup_preflight_allowed_origins(client):
    for origin in ("http://localhost:5173", "http://127.0.0.1:5173", "http://localhost:5174"):
        r = _preflight(client, origin)
        assert r.status_code == 200, (origin, r.text)
        assert r.headers["access-control-allow-origin"] == origin


def test_signup_preflight_disallowed_origin(client):
    r = _preflight(client, "http://evil.example.com")
    assert r.status_code == 400
