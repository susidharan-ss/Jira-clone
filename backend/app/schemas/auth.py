"""Authentication schemas."""

from typing import Optional

from pydantic import BaseModel, ConfigDict, EmailStr, Field, field_validator

from app.core.common_passwords import COMMON_PASSWORDS

SIGNUP_EMAIL_MAX_LENGTH = 254
SIGNUP_PASSWORD_MIN_LENGTH = 10
SIGNUP_PASSWORD_MAX_LENGTH = 72  # bcrypt only uses the first 72 bytes


class LoginRequest(BaseModel):
    email: EmailStr
    password: str = Field(min_length=1)

    @field_validator("email", mode="before")
    @classmethod
    def normalise_email(cls, value):
        if isinstance(value, str):
            return value.strip().lower()
        return value


class RegisterRequest(BaseModel):
    email: EmailStr
    username: str = Field(min_length=3, max_length=100)
    password: str = Field(min_length=8, max_length=128)
    full_name: Optional[str] = None


class ForgotPasswordRequest(BaseModel):
    email: EmailStr


class ResetPasswordRequest(BaseModel):
    token: str
    new_password: str = Field(min_length=8, max_length=128)


class VerifyEmailRequest(BaseModel):
    token: str


class SignupRequest(BaseModel):
    """Public sign-up payload. Email is trimmed and lower-cased."""

    model_config = ConfigDict(extra="forbid")

    email: EmailStr = Field(max_length=SIGNUP_EMAIL_MAX_LENGTH)
    password: str = Field(
        min_length=SIGNUP_PASSWORD_MIN_LENGTH, max_length=SIGNUP_PASSWORD_MAX_LENGTH
    )

    @field_validator("email", mode="before")
    @classmethod
    def normalise_email(cls, value):
        if isinstance(value, str):
            return value.strip().lower()
        return value

    @field_validator("password")
    @classmethod
    def check_password_policy(cls, value: str) -> str:
        if len(value.encode("utf-8")) > SIGNUP_PASSWORD_MAX_LENGTH:
            raise ValueError(
                f"Password must be at most {SIGNUP_PASSWORD_MAX_LENGTH} bytes long"
            )
        if not any(c.isalpha() for c in value) or not any(c.isdigit() for c in value):
            raise ValueError("Password must contain both letters and digits")
        if value.lower() in COMMON_PASSWORDS:
            raise ValueError("Password is too common")
        return value


class SignupResponse(BaseModel):
    message: str


class PasswordRecoveryRequest(BaseModel):
    """Public recovery payload. Email is trimmed and lower-cased."""

    model_config = ConfigDict(extra="forbid")

    email: EmailStr = Field(max_length=SIGNUP_EMAIL_MAX_LENGTH)

    @field_validator("email", mode="before")
    @classmethod
    def normalise_email(cls, value):
        if isinstance(value, str):
            return value.strip().lower()
        return value


class PasswordRecoveryResponse(BaseModel):
    message: str
