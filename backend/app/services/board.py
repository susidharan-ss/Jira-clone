"""Board service."""

from typing import List
from uuid import UUID

from fastapi import HTTPException
from sqlalchemy.orm import Session

from app.models.board import Board
from app.models.board_column import BoardColumn
from app.models.issue import Issue
from app.models.project import Project
from app.repositories.board import BoardRepository, BoardColumnRepository
from app.schemas.board import BoardCreate, BoardColumnCreate, BoardReorderColumns


class BoardService:
    def __init__(self, db: Session) -> None:
        self.db = db
        self.boards = BoardRepository(db)
        self.columns = BoardColumnRepository(db)

    # ------------------------------------------------------------------ create
    def create(self, project: Project, board_in: BoardCreate) -> Board:
        board = self.boards.create(
            {
                "project_id": project.id,
                "name": board_in.name,
                "board_type": board_in.board_type,
                "config": board_in.config or {},
            }
        )
        # Default columns for a new board.
        default_columns = (
            ["Backlog", "To Do", "In Progress", "Done"]
            if board_in.board_type == "scrum"
            else ["To Do", "In Progress", "Done"]
        )
        for idx, name in enumerate(default_columns):
            self.columns.create(
                {
                    "board_id": board.id,
                    "name": name,
                    "position": idx,
                }
            )
        self.db.commit()
        self.db.refresh(board)
        return board

    # ------------------------------------------------------------------ read
    def get(self, board_id: UUID) -> Board | None:
        return self.boards.get(board_id)

    def get_multi_by_project(self, project_id: UUID) -> List[Board]:
        return self.boards.get_multi_by_project(project_id)

    # ------------------------------------------------------------------ update
    def update(self, board: Board, board_in) -> Board:
        data = {}
        if board_in.name is not None:
            data["name"] = board_in.name
        if board_in.board_type is not None:
            data["board_type"] = board_in.board_type
        if board_in.config is not None:
            data["config"] = board_in.config
        return self.boards.update(board, data)

    # ------------------------------------------------------------------ delete
    def delete(self, board: Board) -> None:
        self.boards.delete(board)

    # ------------------------------------------------------------------ columns
    def add_column(self, board: Board, column_in: BoardColumnCreate) -> BoardColumn:
        existing = self.columns.get_by_board_and_name(board.id, column_in.name)
        if existing:
            raise HTTPException(
                status_code=400, detail="Column with this name already exists"
            )
        # Determine next position.
        max_pos = self.db.query(BoardColumn).filter(
            BoardColumn.board_id == board.id
        )
        count = max_pos.count()
        column = self.columns.create(
            {
                "board_id": board.id,
                "name": column_in.name,
                "status_id": column_in.status_id,
                "position": column_in.position if column_in.position is not None else count,
                "wip_limit": column_in.wip_limit,
            }
        )
        self.db.commit()
        self.db.refresh(column)
        return column

    def list_columns(self, board_id: UUID) -> List[BoardColumn]:
        return self.columns.get_multi_by_board(board_id)

    def reorder_columns(
        self, board_id: UUID, reorder: BoardReorderColumns
    ) -> List[BoardColumn]:
        columns = {c.id: c for c in self.columns.get_multi_by_board(board_id)}
        for item in reorder.columns:
            col = columns.get(item.column_id)
            if not col:
                continue
            col.position = item.position
            self.db.add(col)
        self.db.commit()
        return self.columns.get_multi_by_board(board_id)

    # ------------------------------------------------------------------ board view (issues grouped by column)
    def issues_by_column(self, board_id: UUID) -> dict:
        """Return issues grouped by column id for the given board."""
        board = self.boards.get(board_id)
        if not board:
            raise HTTPException(status_code=404, detail="Board not found")
        cols = self.columns.get_multi_by_board(board_id)
        result = {}
        for col in cols:
            query = self.db.query(Issue).filter(
                Issue.project_id == board.project_id,
                Issue.deleted_at.is_(None),
            )
            if col.status_id is not None:
                query = query.filter(Issue.status_id == col.status_id)
            else:
                # Column with no status mapping: issues with no status.
                query = query.filter(Issue.status_id.is_(None))
            result[str(col.id)] = {
                "column": col,
                "issues": query.order_by(Issue.position.asc(), Issue.created_at.asc()).all(),
            }
        return result
