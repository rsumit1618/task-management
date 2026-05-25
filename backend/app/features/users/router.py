from typing import Annotated

from fastapi import APIRouter, Depends

from app.features.users.dependencies import get_current_user
from app.features.users.model import User
from app.features.users.schemas import UserRead

router = APIRouter(prefix="/users", tags=["Users"])


@router.get("/me", response_model=UserRead)
async def get_me(current_user: Annotated[User, Depends(get_current_user)]) -> User:
    return current_user
