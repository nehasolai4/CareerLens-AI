
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.dependencies import get_current_user
from fastapi import Depends

from app.api.health import router as health_router
from app.api.users import router as users_router
from app.routers import resume

app = FastAPI(title="CareerLens AI")
app.include_router(resume.router)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(health_router)
app.include_router(users_router)

@app.get("/protected")
def protected_route(
    current_user: dict = Depends(get_current_user)
):
    return {
        "message": "You are authenticated!",
        "user_id": current_user["sub"],
        "email": current_user.get("email")
    }