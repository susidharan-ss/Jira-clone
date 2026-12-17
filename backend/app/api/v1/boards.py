"""Board routes - scrum/kanban boards and columns."""

from typing import List

from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.orm import Session
from uuid import UUID

from app.api.v1.deps import CurrentUser, DbSession
from app.api.v1.projects import get_org_for_user
from app.core.database import SessionLocal
from app.models.board import Board
from app.models.board_column import BoardColumn
from app.models.project import Project
from app.schemas.board import (
    BoardColumnCreate,
    BoardColumnOut,
    BoardCreate,
    BoardOut,
    BoardReorderColumns,
    BoardUpdate,
    ColumnReorder,
)
from app.services.board import BoardService

router = APIRouter(prefix="/boards", tags=["boards"])


def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


def _project_for_user(db: Session, current_user: CurrentUser, project_id: UUID) -> Project:
    org = get_org_for_user(db, current_user)
    project = db.query(Project).filter(Project.id == project_id).first()
    if not project:
        raise HTTPException(status_code=404, detail="Project not found")
    if project.organization_id != org.id:
        raise HTTPException(status_code=403, detail="Project not in your organization")
    return project


@router.get("", response_model=List[BoardOut])
def list_boards(
    project_id: UUID = Query(..., description="Project id"),
    current_user: CurrentUser = None,
    db: DbSession = None,
):
    _project_for_user(db, current_user, project_id)
    service = BoardService(db)
    return service.get_multi_by_project(project_id)


@router.post("", response_model=BoardOut, status_code=201)
def create_board(
    payload: BoardCreate,
    current_user: CurrentUser,
    db: DbSession,
):
    project = _project_for_user(db, current_user, payload.project_id)
    service = BoardService(db)
    return service.create(project, payload)


@router.get("/{board_id}", response_model=BoardOut)
def get_board(board_id: UUID, current_user: CurrentUser, db: DbSession):
    service = BoardService(db)
    board = service.get(board_id)
    if not board:
        raise HTTPException(status_code=404, detail="Board not found")
    _project_for_user(db, current_user, board.project_id)
    return board


@router.patch("/{board_id}", response_model=BoardOut)
def update_board(
    board_id: UUID,
    payload: BoardUpdate,
    current_user: CurrentUser,
    db: DbSession,
):
    service = BoardService(db)
    board = service.get(board_id)
    if not board:
        raise HTTPException(status_code=404, detail="Board not found")
    _project_for_user(db, current_user, board.project_id)
    return service.update(board, payload)


@router.delete("/{board_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_board(board_id: UUID, current_user: CurrentUser, db: DbSession):
    service = BoardService(db)
    board = service.get(board_id)
    if not board:
        raise HTTPException(status_code=404, detail="Board not found")
    _project_for_user(db, current_user, board.project_id)
    service.delete(board)
    return None


@router.get("/{board_id}/columns", response_model=List[BoardColumnOut])
def list_board_columns(board_id: UUID, current_user: CurrentUser, db: DbSession):
    service = BoardService(db)
    board = service.get(board_id)
    if not board:
        raise HTTPException(status_code=404, detail="Board not found")
    _project_for_user(db, current_user, board.project_id)
    return service.list_columns(board_id)


@router.post("/{board_id}/columns", response_model=BoardColumnOut, status_code=201)
def add_board_column(
    board_id: UUID,
    payload: BoardColumnCreate,
    current_user: CurrentUser,
    db: DbSession,
):
    service = BoardService(db)
    board = service.get(board_id)
    if not board:
        raise HTTPException(status_code=404, detail="Board not found")
    _project_for_user(db, current_user, board.project_id)
    return service.add_column(board, payload)


@router.patch("/{board_id}/columns/reorder", response_model=List[BoardColumnOut])
def reorder_board_columns(
    board_id: UUID,
    payload: BoardReorderColumns,
    current_user: CurrentUser,
    db: DbSession,
):
    service = BoardService(db)
    board = service.get(board_id)
    if not board:
        raise HTTPException(status_code=404, detail="Board not found")
    _project_for_user(db, current_user, board.project_id)
    return service.reorder_columns(board_id, payload)


@router.get("/{board_id}/issues")
def board_issues(board_id: UUID, current_user: CurrentUser, db: DbSession):
    """Issues grouped by column for the board view (drag-and-drop source of truth)."""
    service = BoardService(db)
    board = service.get(board_id)
    if not board:
        raise HTTPException(status_code=404, detail="Board not found")
    _project_for_user(db, current_user, board.project_id)
    grouped = service.issues_by_column(board_id)
    # Serialize columns + issues for the frontend.
    out = []
    for col_id, data in grouped.items():
        col = data["column"]
        out.append(
            {
                "column_id": str(col.id),
                "column_name": col.name,
                "status_id": str(col.status_id) if col.status_id else None,
                "position": col.position,
                "wip_limit": col.wip_limit,
                "issues": [
                    {
                        "id": str(issue.id),
                        "issue_key": issue.issue_key,
                        "summary": issue.summary,
                        "status_id": str(issue.status_id) if issue.status_id else None,
                        "position": issue.position,
                    }
                    for issue in data["issues"]
                ],
            }
        )
    return out
