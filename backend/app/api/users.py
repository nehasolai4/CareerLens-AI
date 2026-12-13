
from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from sqlalchemy import select
from uuid import UUID
from fastapi import HTTPException
from sqlalchemy.exc import IntegrityError

from app.dependencies import get_db
from app.models.user import User
from app.schemas.user import UserResponse
from app.schemas.user import UserCreate
from app.schemas.user import UserUpdate


router = APIRouter()


@router.get("/users", response_model=list[UserResponse])
def get_users(db: Session = Depends(get_db)):

    statement = select(User) #SELECT * FROM users;

    users = db.scalars(statement).all()

    return users




@router.post("/users", response_model=UserResponse, status_code=201)
def create_user(user_data: UserCreate, db: Session = Depends(get_db)):

    new_user = User(
        email=user_data.email,
        full_name=user_data.full_name
    )

    try:
        db.add(new_user)
        db.commit()
        db.refresh(new_user)

        return new_user

    except IntegrityError:
        db.rollback()

        raise HTTPException(
            status_code=409,
            detail="Email already registered"
        )




@router.get("/users/{user_id}", response_model=UserResponse)
def get_user(user_id: UUID, db: Session = Depends(get_db)):

    statement = select(User).where(User.id == user_id) #SELECT * FROM users WHERE id = 'provided-user-id';

    user = db.scalars(statement).first()

    if user is None:
        raise HTTPException(
            status_code=404,
            detail="User not found"
        )

    return user




@router.patch("/users/{user_id}", response_model=UserResponse)
def update_user(
    user_id: UUID,
    user_data: UserUpdate,
    db: Session = Depends(get_db)
):

    user = db.get(User, user_id)

    if user is None:
        raise HTTPException(
            status_code=404,
            detail="User not found"
        )

    update_data = user_data.model_dump(exclude_unset=True)

    for key, value in update_data.items():
        setattr(user, key, value)

    try:
        db.commit()
        db.refresh(user)

        return user

    except IntegrityError:
        db.rollback()

        raise HTTPException(
            status_code=409,
            detail="Email already registered"
        )



@router.delete("/users/{user_id}")
def delete_user(user_id: UUID, db: Session = Depends(get_db)):

    user = db.get(User, user_id)

    if user is None:
        raise HTTPException(
            status_code=404,
            detail="User not found"
        )

    db.delete(user)
    db.commit()

    return {
        "message": "User deleted successfully"
    }


