"""Phase 3: Board tests."""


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
    # Create an org so the creator gets a membership (UserRole).
    client.post(
        "/api/v1/organizations",
        json={"name": "Board Org", "slug": "board-org"},
        headers={"Authorization": f"Bearer {token}"},
    )
    return {"Authorization": f"Bearer {token}"}


def _create_project(client, headers, key="BRD"):
    return client.post(
        "/api/v1/projects",
        json={"name": "Board Project", "key": key, "project_type": "scrum"},
        headers=headers,
    ).json()


def test_create_and_list_boards(client):
    headers = _auth_headers(client)
    project = _create_project(client, headers, key="BRD")

    b = client.post(
        "/api/v1/boards",
        json={"name": "Scrum Board", "board_type": "scrum", "project_id": project["id"]},
        headers=headers,
    )
    assert b.status_code == 201, b.text
    board = b.json()
    assert board["name"] == "Scrum Board"
    assert board["board_type"] == "scrum"
    assert "id" in board

    # Default columns should have been seeded (4 for scrum).
    cols = client.get(f"/api/v1/boards/{board['id']}/columns", headers=headers)
    assert cols.status_code == 200, cols.text
    assert len(cols.json()) == 4, cols.json()

    # List boards for the project.
    r = client.get(f"/api/v1/boards?project_id={project['id']}", headers=headers)
    assert r.status_code == 200
    assert len(r.json()) >= 1

    # Get single board.
    r2 = client.get(f"/api/v1/boards/{board['id']}", headers=headers)
    assert r2.status_code == 200
    assert r2.json()["id"] == board["id"]


def test_add_and_reorder_columns(client):
    headers = _auth_headers(client)
    project = _create_project(client, headers, key="COL")
    board = client.post(
        "/api/v1/boards",
        json={"name": "Board", "board_type": "kanban", "project_id": project["id"]},
        headers=headers,
    ).json()

    # Add a column.
    c = client.post(
        f"/api/v1/boards/{board['id']}/columns",
        json={"name": "Review", "position": 5},
        headers=headers,
    )
    assert c.status_code == 201, c.text

    cols = client.get(f"/api/v1/boards/{board['id']}/columns", headers=headers)
    assert cols.status_code == 200
    column_ids = [col["id"] for col in cols.json()]

    # Reorder columns (reverse).
    reordered = [
        {"column_id": column_ids[i], "position": len(column_ids) - 1 - i}
        for i in range(len(column_ids))
    ]
    r = client.patch(
        f"/api/v1/boards/{board['id']}/columns/reorder",
        json={"columns": reordered},
        headers=headers,
    )
    assert r.status_code == 200, r.text
    ordered = r.json()
    positions = [col["position"] for col in ordered]
    assert positions == sorted(positions)


def test_board_issues_view(client):
    headers = _auth_headers(client)
    project = _create_project(client, headers, key="ISS")
    board = client.post(
        "/api/v1/boards",
        json={"name": "Issue Board", "board_type": "kanban", "project_id": project["id"]},
        headers=headers,
    ).json()

    # Create an issue with the default "Open" status.
    issue = client.post(
        f"/api/v1/projects/{project['id']}/issues",
        json={"summary": "Board issue"},
        headers=headers,
    ).json()

    view = client.get(f"/api/v1/boards/{board['id']}/issues", headers=headers)
    assert view.status_code == 200, view.text
    # Find the column containing the issue.
    found = False
    for col in view.json():
        for i in col["issues"]:
            if i["issue_key"] == issue["issue_key"]:
                found = True
    assert found, "Issue should appear in a board column"


def test_update_and_delete_board(client):
    headers = _auth_headers(client)
    project = _create_project(client, headers, key="UPD")
    board = client.post(
        "/api/v1/boards",
        json={"name": "To Update", "board_type": "kanban", "project_id": project["id"]},
        headers=headers,
    ).json()

    r = client.patch(
        f"/api/v1/boards/{board['id']}",
        json={"name": "Updated Board"},
        headers=headers,
    )
    assert r.status_code == 200, r.text
    assert r.json()["name"] == "Updated Board"

    d = client.delete(f"/api/v1/boards/{board['id']}", headers=headers)
    assert d.status_code == 204

    g = client.get(f"/api/v1/boards/{board['id']}", headers=headers)
    assert g.status_code == 404
