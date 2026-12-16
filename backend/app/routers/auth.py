import uuid
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from ..auth import create_access_token, get_current_user, hash_password, verify_password
from ..database import get_db
from ..models import User
from ..schemas import AuthResponse, LoginRequest, RegisterRequest, UserOut
from ..seed import DEMO_EMAIL, build_welcome_message, ensure_default_plan_for_user, seed_database

router = APIRouter(prefix="/api/auth", tags=["auth"])


def _user_out(user: User) -> UserOut:
    return UserOut(id=user.id, name=user.name, email=user.email, isDemo=user.is_demo)


@router.post("/register", response_model=AuthResponse)
def register(payload: RegisterRequest, db: Session = Depends(get_db)):
    clean_email = payload.email.strip().lower()
    if clean_email == DEMO_EMAIL or db.query(User).filter(User.email == clean_email).first():
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="An account with this email already exists.",
        )

    user = User(
        id=f"user-{uuid.uuid4().hex[:10]}",
        name=payload.name.strip(),
        email=clean_email,
        password_hash=hash_password(payload.password),
        is_demo=False,
    )
    db.add(user)
    db.commit()
    db.refresh(user)

    db.add(build_welcome_message(user.id, user.name.split()[0]))
    ensure_default_plan_for_user(db, user.id)
    db.commit()

    token = create_access_token(user.id)
    return AuthResponse(access_token=token, user=_user_out(user))


@router.post("/login", response_model=AuthResponse)
def login(payload: LoginRequest, db: Session = Depends(get_db)):
    clean_email = payload.email.strip().lower()
    user = db.query(User).filter(User.email == clean_email).first()
    if not user or not verify_password(payload.password, user.password_hash):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid email or password. Try again or use Demo Sign-In.",
        )
    token = create_access_token(user.id)
    return AuthResponse(access_token=token, user=_user_out(user))


@router.post("/demo", response_model=AuthResponse)
def login_demo(db: Session = Depends(get_db)):
    demo_user = db.query(User).filter(User.email == DEMO_EMAIL).first()
    if not demo_user:
        seed_database(db)
        demo_user = db.query(User).filter(User.email == DEMO_EMAIL).first()
    token = create_access_token(demo_user.id)
    return AuthResponse(access_token=token, user=_user_out(demo_user))


@router.get("/me", response_model=UserOut)
def get_me(current_user: User = Depends(get_current_user)):
    return _user_out(current_user)
