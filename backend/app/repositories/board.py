"""Board repository."""

from typing import List, Optional
from uuid import UUID

from sqlalchemy.orm import Session

from app.models.board import Board
from app.models.board_column import BoardColumn
from app.repositories.base_crud import BaseCRUDRepository


class BoardRepository(BaseCRUDRepository[Board]):
    def __init__(self, db: Session) -> None:
        super().__init__(db, Board)

    def get_multi_by_project(self, project_id: UUID) -> List[Board]:
        return (
            self.db.query(Board)
            .filter(Board.project_id == project_id)
            .order_by(Board.created_at.desc())
            .all()
        )


class BoardColumnRepository(BaseCRUDRepository[BoardColumn]):
    def __init__(self, db: Session) -> None:
        super().__init__(db, BoardColumn)

    def get_multi_by_board(self, board_id: UUID) -> List[BoardColumn]:
        return (
            self.db.query(BoardColumn)
            .filter(BoardColumn.board_id == board_id)
            .order_by(BoardColumn.position.asc(), BoardColumn.created_at.asc())
            .all()
        )

    def get_by_board_and_name(self, board_id: UUID, name: str) -> Optional[BoardColumn]:
        return (
            self.db.query(BoardColumn)
            .filter(BoardColumn.board_id == board_id, BoardColumn.name == name)
            .first()
        )
