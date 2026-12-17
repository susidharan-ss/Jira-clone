"""Phase 2: Issue CRUD, key sequencing, transition, comment, worklog, history."""

import time


def _auth_headers(client):
    client.post(
        "/api/v1/auth/register",
        json={
            "email": "dev@example.com",
            "username": "dev",
            "password": "Secret1234",
            "full_name": "Developer",
        },
    )
    login = client.post(
        "/api/v1/auth/login",
        json={"email": "dev@example.com", "password": "Secret1234"},
    )
    token = login.json()["access_token"]
    client.post(
        "/api/v1/organizations",
        json={"name": "Issue Org", "slug": "issue-org"},
        headers={"Authorization": f"Bearer {token}"},
    )
    return {"Authorization": f"Bearer {token}"}


def _create_project(client, headers, key="OMP"):
    return client.post(
        "/api/v1/projects",
        json={"name": "OneMeal", "key": key, "project_type": "scrum"},
        headers=headers,
    ).json()


def _first_status_id(client, headers, name="Open"):
    statuses = client.get(
        "/api/v1/issue-statuses", headers=headers
    ).json()
    return next(s["id"] for s in statuses if s["name"] == name)


def test_issue_key_sequencing(client):
    headers = _auth_headers(client)
    project = _create_project(client, headers, key="OMP")

    # Three issues should be OMP-101, OMP-102, OMP-103 (counter starts at 101)
    keys = []
    for i in range(3):
        r = client.post(
            f"/api/v1/projects/{project['id']}/issues",
            json={"summary": f"Issue {i + 1}"},
            headers=headers,
        )
        assert r.status_code == 201, r.text
        keys.append(r.json()["issue_key"])

    assert keys == ["OMP-101", "OMP-102", "OMP-103"], keys


def test_issue_crud(client):
    headers = _auth_headers(client)
    project = _create_project(client, headers, key="BUG")

    r = client.post(
        f"/api/v1/projects/{project['id']}/issues",
        json={
            "summary": "Login crash",
            "description": "App crashes on login",
            "status_id": _first_status_id(client, headers, "Open"),
        },
        headers=headers,
    )
    assert r.status_code == 201, r.text
    issue = r.json()
    assert issue["issue_key"] == "BUG-101"
    assert issue["summary"] == "Login crash"

    ik = issue["issue_key"]

    # Get issue
    r2 = client.get(f"/api/v1/issues/{ik}", headers=headers)
    assert r2.status_code == 200
    assert r2.json()["issue_key"] == ik

    # Update issue
    r3 = client.patch(
        f"/api/v1/issues/{ik}",
        json={"summary": "Login crash on iOS", "description": "Fixed description"},
        headers=headers,
    )
    assert r3.status_code == 200, r3.text
    assert r3.json()["summary"] == "Login crash on iOS"

    # Not found
    r4 = client.get("/api/v1/issues/NONEXISTENT-1", headers=headers)
    assert r4.status_code == 404


def test_status_transition(client):
    headers = _auth_headers(client)
    project = _create_project(client, headers, key="TRN")
    issue = client.post(
        f"/api/v1/projects/{project['id']}/issues",
        json={"summary": "Transition me"},
        headers=headers,
    ).json()
    ik = issue["issue_key"]

    statuses = client.get("/api/v1/issue-statuses", headers=headers).json()
    done = next(s for s in statuses if s["name"] == "Done")

    r = client.post(
        f"/api/v1/issues/{ik}/transition",
        json={"status_id": done["id"], "comment": "Resolved"},
        headers=headers,
    )
    assert r.status_code == 200, r.text
    assert r.json()["status_id"] == done["id"]

    # Re-transition to same status rejected
    r2 = client.post(
        f"/api/v1/issues/{ik}/transition",
        json={"status_id": done["id"]},
        headers=headers,
    )
    assert r2.status_code == 400


def test_comment_worklog_history(client):
    headers = _auth_headers(client)
    project = _create_project(client, headers, key="CWH")
    issue = client.post(
        f"/api/v1/projects/{project['id']}/issues",
        json={"summary": "Track me"},
        headers=headers,
    ).json()
    ik = issue["issue_key"]

    # Comment
    c = client.post(
        f"/api/v1/issues/{ik}/comments",
        json={"body": "First comment"},
        headers=headers,
    )
    assert c.status_code == 201, c.text
    comments = client.get(f"/api/v1/issues/{ik}/comments", headers=headers).json()
    assert len(comments) == 1
    assert comments[0]["body"] == "First comment"

    # Worklog
    w = client.post(
        f"/api/v1/issues/{ik}/worklogs",
        json={"time_spent_minutes": 30, "comment": "looked into it"},
        headers=headers,
    )
    assert w.status_code == 201, w.text
    worklogs = client.get(f"/api/v1/issues/{ik}/worklogs", headers=headers).json()
    assert len(worklogs) == 1
    assert worklogs[0]["time_spent_minutes"] == 30

    # History
    history = client.get(f"/api/v1/issues/{ik}/history", headers=headers).json()
    assert len(history) >= 1  # at least "created"

    # Delete issue
    r = client.delete(f"/api/v1/issues/{ik}", headers=headers)
    assert r.status_code == 204
