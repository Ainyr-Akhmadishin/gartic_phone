# настройка входа: jwt, cookie и fastapi_users
import os
import uuid

from fastapi_users import FastAPIUsers
from fastapi_users.authentication import AuthenticationBackend, CookieTransport, JWTStrategy

from app.models import Users
from app.usermanager import get_user_manager


# на https включаем secure-cookie через переменную окружения
COOKIE_SECURE = os.getenv('GARTIC_COOKIE_SECURE', 'false').strip().lower() in (
    '1', 'true', 'yes', 'on'
)

cookie_transport = CookieTransport(
    cookie_name='gartic',
    cookie_max_age=3600,
    # без domain cookie работает и на localhost, и по ip
    cookie_domain=None,
    cookie_path='/',
    cookie_secure=COOKIE_SECURE,
    cookie_httponly=True,
    cookie_samesite='lax',
)

SECRET = os.getenv('SECRET',
                   'SECRET')


def get_jwt_strategy() -> JWTStrategy:
    return JWTStrategy(secret=SECRET, lifetime_seconds=3600)


# для "запомнить меня" — долгий токен
def get_long_lifetime() -> JWTStrategy:
    return JWTStrategy(secret=SECRET, lifetime_seconds=2590000)


def get_short_lifetime() -> JWTStrategy:
    return JWTStrategy(secret=SECRET, lifetime_seconds=3600)


auth_backend = AuthenticationBackend(
    name='jwt',
    get_strategy=get_jwt_strategy,
    transport=cookie_transport,
)

fastapi_users = FastAPIUsers[Users, uuid.UUID](
    get_user_manager=get_user_manager,
    auth_backends=[auth_backend],
)

current_user = fastapi_users.current_user(active=True)
