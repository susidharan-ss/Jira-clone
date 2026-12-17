"""Phase 3: Sprint tests."""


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
        json={"name": "Sprint Org", "slug": "sprint-org"},
        headers={"Authorization": f"Bearer {token}"},
    )
    return {"Authorization": f"Bearer {token}"}


def _create_project(client, headers, key="SPR"):
    return client.post(
        "/api/v1/projects",
        json={"name": "Sprint Project", "key": key, "project_type": "scrum"},
        headers=headers,
    ).json()


def _create_issue(client, headers, project, summary="Sprint issue"):
    return client.post(
        f"/api/v1/projects/{project['id']}/issues",
        json={"summary": summary},
        headers=headers,
    ).json()


def test_create_and_list_sprints(client):
    headers = _auth_headers(client)
    project = _create_project(client, headers, key="SPR")

    s = client.post(
        "/api/v1/sprints",
        json={
            "name": "Sprint 1",
            "goal": "Ship it",
            "project_id": project["id"],
            "status": "planning",
        },
        headers=headers,
    )
    assert s.status_code == 201, s.text
    sprint = s.json()
    assert sprint["name"] == "Sprint 1"
    assert sprint["status"] == "planning"
    assert "id" in sprint

    # List sprints for the project.
    r = client.get(f"/api/v1/sprints?project_id={project['id']}", headers=headers)
    assert r.status_code == 200
    assert len(r.json()) >= 1

    # Get single sprint.
    r2 = client.get(f"/api/v1/sprints/{sprint['id']}", headers=headers)
    assert r2.status_code == 200
    assert r2.json()["id"] == sprint["id"]


def test_start_and_complete_sprint(client):
    headers = _auth_headers(client)
    project = _create_project(client, headers, key="LIFE")
    sprint = client.post(
        "/api/v1/sprints",
        json={"name": "Lifecycle", "project_id": project["id"], "status": "planning"},
        headers=headers,
    ).json()

    # Start.
    started = client.post(f"/api/v1/sprints/{sprint['id']}/start", headers=headers)
    assert started.status_code == 200, started.text
    assert started.json()["status"] == "active"
    assert started.json()["start_date"] is not None

    # Complete.
    completed = client.post(f"/api/v1/sprints/{sprint['id']}/complete", headers=headers)
    assert completed.status_code == 200, completed.text
    assert completed.json()["status"] == "completed"
    assert completed.json()["end_date"] is not None


def test_only_one_active_sprint(client):
    headers = _auth_headers(client)
    project = _create_project(client, headers, key="ONE")
    s1 = client.post(
        "/api/v1/sprints",
        json={"name": "Sprint One", "project_id": project["id"], "status": "planning"},
        headers=headers,
    ).json()
    s2 = client.post(
        "/api/v1/sprints",
        json={"name": "Sprint Two", "project_id": project["id"], "status": "planning"},
        headers=headers,
    ).json()

    client.post(f"/api/v1/sprints/{s1['id']}/start", headers=headers)
    r = client.post(f"/api/v1/sprints/{s2['id']}/start", headers=headers)
    assert r.status_code == 400, r.text


def test_add_and_remove_issue_from_sprint(client):
    headers = _auth_headers(client)
    project = _create_project(client, headers, key="ASG")
    issue = _create_issue(client, headers, project, "Add to sprint")
    sprint = client.post(
        "/api/v1/sprints",
        json={"name": "Sprint", "project_id": project["id"], "status": "planning"},
        headers=headers,
    ).json()

    # Add issue.
    a = client.post(
        f"/api/v1/sprints/{sprint['id']}/issues",
        json={"issue_id": issue["id"]},
        headers=headers,
    )
    assert a.status_code == 201, a.text

    # List sprint issues.
    lst = client.get(f"/api/v1/sprints/{sprint['id']}/issues", headers=headers)
    assert lst.status_code == 200
    keys = [i["issue_key"] for i in lst.json()]
    assert issue["issue_key"] in keys

    # Remove issue.
    d = client.delete(
        f"/api/v1/sprints/{sprint['id']}/issues/{issue['id']}", headers=headers
    )
    assert d.status_code == 204

    lst2 = client.get(f"/api/v1/sprints/{sprint['id']}/issues", headers=headers)
    keys2 = [i["issue_key"] for i in lst2.json()]
    assert issue["issue_key"] not in keys2


def test_backlog_and_reorder(client):
    headers = _auth_headers(client)
    project = _create_project(client, headers, key="BKL")
    i1 = _create_issue(client, headers, project, "Backlog one")
    i2 = _create_issue(client, headers, project, "Backlog two")
    # Put one in a sprint so it leaves the backlog.
    sprint = client.post(
        "/api/v1/sprints",
        json={"name": "Sprint", "project_id": project["id"], "status": "planning"},
        headers=headers,
    ).json()
    client.post(
        f"/api/v1/sprints/{sprint['id']}/issues",
        json={"issue_id": i2["id"]},
        headers=headers,
    )

    bl = client.get(f"/api/v1/issues/backlog?project_id={project['id']}", headers=headers)
    assert bl.status_code == 200, bl.text
    keys = [i["issue_key"] for i in bl.json()]
    assert i1["issue_key"] in keys
    assert i2["issue_key"] not in keys

    # Reorder: move i1 to position 5 and into the sprint.
    r = client.patch(
        "/api/v1/issues/reorder",
        json={
            "updates": [
                {"issue_id": i1["id"], "position": 5, "sprint_id": sprint["id"]}
            ]
        },
        headers=headers,
    )
    assert r.status_code == 204

    bl2 = client.get(f"/api/v1/issues/backlog?project_id={project['id']}", headers=headers)
    keys2 = [i["issue_key"] for i in bl2.json()]
    assert i1["issue_key"] not in keys2  # moved into sprint
