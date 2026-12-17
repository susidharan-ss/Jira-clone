"""Phase 2: Project CRUD tests."""

import time


def _auth_headers(client):
    client.post(
        "/api/v1/auth/register",
        json={
            "email": "pm@example.com",
            "username": "pmanager",
            "password": "Secret1234",
            "full_name": "Project Manager",
        },
    )
    login = client.post(
        "/api/v1/auth/login",
        json={"email": "pm@example.com", "password": "Secret1234"},
    )
    token = login.json()["access_token"]
    return {"Authorization": f"Bearer {token}"}


def test_create_and_list_projects(client):
    headers = _auth_headers(client)
    # Create organization (seeds default lookups)
    org = client.post(
        "/api/v1/organizations",
        json={"name": "Acme Corp", "slug": "acme", "description": "A test org"},
        headers=headers,
    )
    assert org.status_code == 201, org.text

    # Create project
    r = client.post(
        "/api/v1/projects",
        json={
            "name": "OneMeal",
            "key": "OMP",
            "description": "Food delivery",
            "project_type": "scrum",
        },
        headers=headers,
    )
    assert r.status_code == 201, r.text
    project = r.json()
    assert project["key"] == "OMP"
    assert project["name"] == "OneMeal"
    assert project["project_type"] == "scrum"
    assert "id" in project

    # List projects
    r2 = client.get("/api/v1/projects", headers=headers)
    assert r2.status_code == 200
    assert len(r2.json()) >= 1

    # Get single project
    r3 = client.get(f"/api/v1/projects/{project['id']}", headers=headers)
    assert r3.status_code == 200
    assert r3.json()["key"] == "OMP"

    # Duplicate key rejected
    r4 = client.post(
        "/api/v1/projects",
        json={
            "name": "OneMeal 2",
            "key": "OMP",
            "project_type": "kanban",
        },
        headers=headers,
    )
    assert r4.status_code == 400


def test_create_project_requires_auth(client):
    r = client.post(
        "/api/v1/projects",
        json={"name": "No Auth", "key": "NOA", "project_type": "scrum"},
    )
    assert r.status_code == 401


def test_archive_project(client):
    headers = _auth_headers(client)
    org = client.post(
        "/api/v1/organizations",
        json={"name": "Archive Org", "slug": "archive-org"},
        headers=headers,
    )
    assert org.status_code == 201
    project = client.post(
        "/api/v1/projects",
        json={"name": "To Archive", "key": "ARC", "project_type": "kanban"},
        headers=headers,
    ).json()

    r = client.post(f"/api/v1/projects/{project['id']}/archive", headers=headers)
    assert r.status_code == 200, r.text
    assert r.json()["is_archived"] is True


def test_add_and_list_project_members(client):
    headers = _auth_headers(client)
    # Create an organization so the creator gets a membership (UserRole).
    org = client.post(
        "/api/v1/organizations",
        json={"name": "Members Org", "slug": "members-org"},
        headers=headers,
    )
    assert org.status_code == 201, org.text

    # Register a second user to add as member
    client.post(
        "/api/v1/auth/register",
        json={
            "email": "dev@example.com",
            "username": "dev",
            "password": "Secret1234",
        },
    )
    project = client.post(
        "/api/v1/projects",
        json={"name": "Members", "key": "MEM", "project_type": "scrum"},
        headers=headers,
    ).json()
    assert "id" in project

    # Get the dev user's id via login + /users/me
    dev_login = client.post(
        "/api/v1/auth/login",
        json={"email": "dev@example.com", "password": "Secret1234"},
    )
    assert dev_login.status_code == 200
    dev_token = dev_login.json()["access_token"]
    dev_me = client.get(
        "/api/v1/users/me", headers={"Authorization": f"Bearer {dev_token}"}
    )
    assert dev_me.status_code == 200
    dev_user_id = dev_me.json()["id"]

    # Add dev as a project member
    r_add = client.post(
        f"/api/v1/projects/{project['id']}/members",
        json={"user_id": dev_user_id, "role_id": None},
        headers=headers,
    )
    assert r_add.status_code == 201, r_add.text

    # List members and verify dev is present
    r = client.get(f"/api/v1/projects/{project['id']}/members", headers=headers)
    assert r.status_code == 200, r.text
    member_user_ids = [m["user_id"] for m in r.json()]
    assert dev_user_id in member_user_ids
