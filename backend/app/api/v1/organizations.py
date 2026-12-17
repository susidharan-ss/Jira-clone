"""Organization routes."""

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from uuid import UUID

from app.api.v1.deps import CurrentUser, DbSession
from app.core.database import SessionLocal
from app.models.user import User
from app.schemas.organization import (
    OrganizationCreate,
    OrganizationOut,
    OrganizationUpdate,
    MemberInvite,
)
from app.services.organization import OrganizationService

router = APIRouter(prefix="/organizations", tags=["organizations"])


def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


@router.post("", response_model=OrganizationOut, status_code=201)
def create_organization(
    payload: OrganizationCreate,
    current_user: CurrentUser,
    db: Session = Depends(get_db),
):
    service = OrganizationService(db)
    return service.create(org_in=payload, owner=current_user)


@router.get("/{org_id}", response_model=OrganizationOut)
def get_organization(org_id: UUID, current_user: CurrentUser, db: Session = Depends(get_db)):
    service = OrganizationService(db)
    org = service.get(org_id)
    if not org:
        raise HTTPException(status_code=404, detail="Organization not found")
    return org


@router.patch("/{org_id}", response_model=OrganizationOut)
def update_organization(
    org_id: UUID,
    payload: OrganizationUpdate,
    current_user: CurrentUser,
    db: Session = Depends(get_db),
):
    service = OrganizationService(db)
    org = service.get(org_id)
    if not org:
        raise HTTPException(status_code=404, detail="Organization not found")
    return service.update(org, payload)


@router.post("/{org_id}/invite", status_code=201)
def invite_member(
    org_id: UUID,
    payload: MemberInvite,
    current_user: CurrentUser,
    db: Session = Depends(get_db),
):
    service = OrganizationService(db)
    return service.invite_member(org_id, payload, current_user)
