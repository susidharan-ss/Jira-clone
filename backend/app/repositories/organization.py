"""Organization repository."""

from typing import Optional

from sqlalchemy.orm import Session

from app.models.organization import Organization
from app.repositories.base import BaseRepository


class OrganizationRepository(BaseRepository[Organization]):
    def __init__(self, db: Session) -> None:
        super().__init__(db, Organization)

    def get_by_slug(self, slug: str) -> Optional[Organization]:
        return (
            self.db.query(Organization)
            .filter(Organization.slug == slug, Organization.deleted_at.is_(None))
            .first()
        )
