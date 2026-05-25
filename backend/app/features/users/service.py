from app.core.security import hash_password
from app.features.users.model import User
from app.features.users.repository import UserRepository
from app.features.users.schemas import UserCreate
from app.shared.exceptions import bad_request


class UserService:
    def __init__(self, users: UserRepository) -> None:
        self._users = users

    async def create_user(self, payload: UserCreate) -> User:
        existing = await self._users.get_by_email(payload.email)
        if existing:
            raise bad_request("Email is already registered")
        user = User(
            email=payload.email.lower(),
            full_name=payload.full_name,
            hashed_password=hash_password(payload.password),
        )
        return await self._users.add(user)
