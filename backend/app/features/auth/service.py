from sqlalchemy.ext.asyncio import AsyncSession

from app.core.security import create_access_token, verify_password
from app.features.auth.schemas import LoginRequest, RegisterRequest, TokenResponse
from app.features.users.model import User
from app.features.users.repository import UserRepository
from app.features.users.schemas import UserRead
from app.features.users.service import UserService
from app.shared.exceptions import unauthorized


class AuthService:
    def __init__(self, session: AsyncSession) -> None:
        self._session = session
        self._users = UserRepository(session)

    async def register(self, payload: RegisterRequest) -> TokenResponse:
        user = await UserService(self._users).create_user(payload)
        await self._session.commit()
        return self._token_for_user(user)

    async def login(self, payload: LoginRequest) -> TokenResponse:
        user = await self._users.get_by_email(payload.email)
        if user is None or not verify_password(payload.password, user.hashed_password):
            raise unauthorized("Invalid email or password")
        return self._token_for_user(user)

    def _token_for_user(self, user: User) -> TokenResponse:
        token = create_access_token(str(user.id))
        return TokenResponse(access_token=token, user=UserRead.model_validate(user))
