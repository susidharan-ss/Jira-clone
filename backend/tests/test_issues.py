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


def test_create_issue_keeps_dialog_fields(client):
    headers = _auth_headers(client)
    me = client.get("/api/v1/users/me", headers=headers).json()
    project = _create_project(client, headers, key="DLG")
    priorities = client.get("/api/v1/priorities", headers=headers).json()
    medium = next(p["id"] for p in priorities if p["name"] == "Medium")
    fields = {
        "description": "Steps to reproduce",
        "priority_id": medium,
        "due_date": "2027-01-15",
        "assignee_id": me["id"],
    }

    key = _mk_issue(client, headers, project, "From dialog", **fields)["issue_key"]

    saved = client.get(f"/api/v1/issues/{key}", headers=headers).json()
    assert {name: saved[name] for name in fields} == fields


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


def _mk_issue(client, headers, project, summary, **extra):
    r = client.post(
        f"/api/v1/projects/{project['id']}/issues",
        json={"summary": summary, **extra},
        headers=headers,
    )
    assert r.status_code == 201, r.text
    return r.json()


def test_home_issue_tabs_star_view_search(client):
    headers = _auth_headers(client)
    me = client.get("/api/v1/users/me", headers=headers).json()
    project = _create_project(client, headers, key="HOM")
    a = _mk_issue(client, headers, project, "Card fails", assignee_id=me["id"])
    b = _mk_issue(client, headers, project, "Polish AI")

    # Requires auth
    assert client.get("/api/v1/issues").status_code in (401, 403)

    # Recommended lists everything; assigned only mine; counter matches
    rec = client.get("/api/v1/issues?tab=recommended", headers=headers).json()
    assert {i["issue_key"] for i in rec} == {a["issue_key"], b["issue_key"]}
    assigned = client.get("/api/v1/issues?tab=assigned", headers=headers).json()
    assert [i["issue_key"] for i in assigned] == [a["issue_key"]]
    assert client.get("/api/v1/issues/assigned-count", headers=headers).json() == {"count": 1}

    # Starred / viewed start empty
    assert client.get("/api/v1/issues?tab=starred", headers=headers).json() == []
    assert client.get("/api/v1/issues?tab=viewed", headers=headers).json() == []

    assert client.put(f"/api/v1/issues/{b['issue_key']}/star", headers=headers).status_code == 204
    starred = client.get("/api/v1/issues?tab=starred", headers=headers).json()
    assert [i["issue_key"] for i in starred] == [b["issue_key"]] and starred[0]["is_starred"]
    assert client.delete(f"/api/v1/issues/{b['issue_key']}/star", headers=headers).status_code == 204
    assert client.get("/api/v1/issues?tab=starred", headers=headers).json() == []

    assert client.post(f"/api/v1/issues/{a['issue_key']}/view", headers=headers).status_code == 204
    viewed = client.get("/api/v1/issues?tab=viewed", headers=headers).json()
    assert [i["issue_key"] for i in viewed] == [a["issue_key"]]

    # Worked on: creator counts
    worked = client.get("/api/v1/issues?tab=worked_on", headers=headers).json()
    assert len(worked) == 2

    # Search + validation + unknown issue
    found = client.get("/api/v1/issues?q=polish", headers=headers).json()
    assert [i["issue_key"] for i in found] == [b["issue_key"]]
    assert client.get("/api/v1/issues?tab=bogus", headers=headers).status_code == 422
    assert client.put("/api/v1/issues/NOPE-1/star", headers=headers).status_code == 404


def _other_org_headers(client):
    client.post(
        "/api/v1/auth/register",
        json={"email": "other@example.com", "username": "other", "password": "Secret1234"},
    )
    login = client.post(
        "/api/v1/auth/login", json={"email": "other@example.com", "password": "Secret1234"}
    )
    headers = {"Authorization": f"Bearer {login.json()['access_token']}"}
    client.post("/api/v1/organizations", json={"name": "Other Org", "slug": "other-org"}, headers=headers)
    return headers


def test_issue_endpoints_require_auth(client):
    headers = _auth_headers(client)
    project = _create_project(client, headers, key="SEC")
    key = _mk_issue(client, headers, project, "Private")["issue_key"]
    for path in ("", "/comments", "/worklogs", "/history"):
        assert client.get(f"/api/v1/issues/{key}{path}").status_code in (401, 403), path


def test_issue_endpoints_are_scoped_to_organization(client):
    headers = _auth_headers(client)
    other = _other_org_headers(client)
    project = _create_project(client, headers, key="SEC")
    key = _mk_issue(client, headers, project, "Private")["issue_key"]
    other_done = _first_status_id(client, other, "Done")

    for path in ("", "/comments", "/worklogs", "/history"):
        assert client.get(f"/api/v1/issues/{key}{path}", headers=other).status_code == 404, path
    for path, body in (
        ("transition", {"status_id": other_done}),
        ("comments", {"body": "intruder"}),
        ("worklogs", {"time_spent_minutes": 5}),
    ):
        r = client.post(f"/api/v1/issues/{key}/{path}", json=body, headers=other)
        assert r.status_code == 404, path
    assert client.get(f"/api/v1/issues/{key}/comments", headers=headers).json() == []

    # A status belonging to another organization is rejected.
    r = client.post(
        f"/api/v1/issues/{key}/transition", json={"status_id": other_done}, headers=headers
    )
    assert r.status_code == 400


def test_colliding_issue_keys_resolve_within_own_organization(client):
    headers = _auth_headers(client)
    other = _other_org_headers(client)
    mine = _mk_issue(client, headers, _create_project(client, headers, key="DUP"), "Mine")
    theirs = _mk_issue(client, other, _create_project(client, other, key="DUP"), "Theirs")
    key = mine["issue_key"]
    assert theirs["issue_key"] == key

    assert client.get(f"/api/v1/issues/{key}", headers=headers).json()["summary"] == "Mine"
    assert client.get(f"/api/v1/issues/{key}", headers=other).json()["summary"] == "Theirs"
    assert (
        client.post(f"/api/v1/issues/{key}/comments", json={"body": "hi"}, headers=other).status_code
        == 201
    )
    assert client.get(f"/api/v1/issues/{key}/comments", headers=headers).json() == []
