from pydantic import BaseModel, EmailStr

from app.features.users.schemas import UserCreate, UserRead


class LoginRequest(BaseModel):
    email: EmailStr
    password: str


class TokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user: UserRead


class RegisterRequest(UserCreate):
    pass
