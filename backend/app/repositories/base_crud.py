"""Base CRUD repository for models without soft-delete (no deleted_at column)."""

from typing import Generic, TypeVar

from sqlalchemy.orm import Query, Session

ModelType = TypeVar("ModelType")


class BaseCRUDRepository(Generic[ModelType]):
    def __init__(self, db: Session, model: type[ModelType]) -> None:
        self.db = db
        self.model = model

    def _query(self) -> Query:
        return self.db.query(self.model)

    def get(self, id) -> ModelType | None:
        return self._query().filter(self.model.id == id).first()

    def get_multi(self, skip: int = 0, limit: int = 100):
        return self._query().offset(skip).limit(limit).all()

    def create(self, obj_in: dict) -> ModelType:
        db_obj = self.model(**obj_in)
        self.db.add(db_obj)
        self.db.commit()
        self.db.refresh(db_obj)
        return db_obj

    def update(self, db_obj: ModelType, obj_in: dict) -> ModelType:
        for field, value in obj_in.items():
            setattr(db_obj, field, value)
        self.db.add(db_obj)
        self.db.commit()
        self.db.refresh(db_obj)
        return db_obj

    def delete(self, db_obj: ModelType) -> None:
        self.db.delete(db_obj)
        self.db.commit()
