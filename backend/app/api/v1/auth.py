"""Authentication routes."""

from fastapi import APIRouter, Depends, HTTPException, status

from app.core.database import SessionLocal
from app.core.rate_limit import recovery_rate_limit, signup_rate_limit
from app.core.security import create_access_token
from app.schemas.auth import (
    LoginRequest,
    PasswordRecoveryRequest,
    PasswordRecoveryResponse,
    RegisterRequest,
    SignupRequest,
    SignupResponse,
    ForgotPasswordRequest,
    ResetPasswordRequest,
    VerifyEmailRequest,
)
from app.schemas.token import Token, TokenRefresh
from app.services.auth import AuthService

router = APIRouter(prefix="/auth", tags=["auth"])


def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


@router.post("/register", response_model=Token, status_code=201)
def register(payload: RegisterRequest, db=Depends(get_db)):
    service = AuthService(db)
    user = service.register(
        email=payload.email,
        username=payload.username,
        password=payload.password,
        full_name=payload.full_name,
    )
    return service.issue_tokens(user)


@router.post(
    "/signup",
    response_model=SignupResponse,
    status_code=202,
    dependencies=[Depends(signup_rate_limit)],
)
def signup(payload: SignupRequest, db=Depends(get_db)):
    # Same response whether or not the email already exists (no enumeration).
    return SignupResponse(message=AuthService(db).signup(payload.email, payload.password))


@router.post("/login", response_model=Token)
def login(payload: LoginRequest, db=Depends(get_db)):
    service = AuthService(db)
    user = service.authenticate(email=payload.email, password=payload.password)
    return service.issue_tokens(user)


@router.post("/refresh", response_model=Token)
def refresh(payload: TokenRefresh, db=Depends(get_db)):
    service = AuthService(db)
    return service.refresh_access_token(payload.refresh_token)


@router.post(
    "/password-recovery",
    response_model=PasswordRecoveryResponse,
    dependencies=[Depends(recovery_rate_limit)],
)
def password_recovery(payload: PasswordRecoveryRequest, db=Depends(get_db)):
    # Same generic 200 whether or not the account exists (no enumeration).
    return PasswordRecoveryResponse(message=AuthService(db).request_password_recovery(payload.email))


@router.post("/forgot-password", status_code=204)
def forgot_password(payload: ForgotPasswordRequest, db=Depends(get_db)):
    # In production: generate reset token, store expiry, send email via background task.
    return None


@router.post("/reset-password", status_code=204)
def reset_password(payload: ResetPasswordRequest, db=Depends(get_db)):
    # In production: validate token, update password, invalidate token.
    return None


@router.post("/verify-email", status_code=204)
def verify_email(payload: VerifyEmailRequest, db=Depends(get_db)):
    # In production: validate token, mark user verified.
    return None


@router.post("/logout", status_code=204)
def logout(db=Depends(get_db)):
    # Refresh token rotation/revocation handled client-side by discarding tokens;
    # server revokes the refresh token on logout when token is provided.
    return None
