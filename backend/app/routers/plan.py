import uuid
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from ..auth import get_current_user
from ..database import get_db
from ..models import DailyPlan, DailyPlanItem, User, UserWellnessState
from ..schemas import CustomPlanItemCreate, DailyPlanOut, PlanItemOut, PlanSettingsUpdate
from ..seed import ensure_default_plan_for_user
from ..services.plan_service import generate_plan_items

router = APIRouter(prefix="/api/plan", tags=["plan"])


def _plan_out(plan: DailyPlan) -> DailyPlanOut:
    return DailyPlanOut(
        moodId=plan.mood_id,
        goals=plan.goals or [],
        preferences=plan.preferences or [],
        variantSeed=plan.variant_seed,
        items=[
            PlanItemOut(
                id=item.id,
                title=item.title,
                category=item.category,
                duration=item.duration,
                completed=item.completed,
                isCustom=item.is_custom,
                route=item.route,
                routeLabel=item.route_label,
            )
            for item in plan.items
        ],
    )


@router.get("", response_model=DailyPlanOut)
def get_daily_plan(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    plan = ensure_default_plan_for_user(db, current_user.id)
    return _plan_out(plan)


@router.put("", response_model=DailyPlanOut)
def update_or_regenerate_plan(
    payload: PlanSettingsUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    plan = ensure_default_plan_for_user(db, current_user.id)
    if payload.moodId is not None:
        plan.mood_id = payload.moodId
    if payload.goals is not None:
        plan.goals = payload.goals
    if payload.preferences is not None:
        plan.preferences = payload.preferences
    if payload.regenerate:
        plan.variant_seed += 1

    states = db.query(UserWellnessState).filter(UserWellnessState.user_id == current_user.id).all()
    completed_count = sum(1 for s in states if s.is_completed)
    saved_count = sum(1 for s in states if s.is_saved)

    custom_items = [i for i in plan.items if i.is_custom]
    db.query(DailyPlanItem).filter(
        DailyPlanItem.plan_id == plan.id,
        DailyPlanItem.is_custom == False,  # noqa: E712
    ).delete()

    generated = generate_plan_items(
        mood_id=plan.mood_id,
        goals=plan.goals or [],
        preferences=plan.preferences or [],
        completed_count=completed_count,
        saved_count=saved_count,
        variant_seed=plan.variant_seed,
    )
    for idx, g in enumerate(generated):
        db.add(
            DailyPlanItem(
                id=f"planitem-{uuid.uuid4().hex[:10]}",
                plan_id=plan.id,
                title=g["title"],
                category=g["category"],
                duration=g["duration"],
                completed=False,
                is_custom=False,
                route=g["route"],
                route_label=g["route_label"],
                sort_order=idx,
            )
        )
    for idx, c in enumerate(custom_items):
        c.sort_order = len(generated) + idx

    db.commit()
    db.refresh(plan)
    return _plan_out(plan)


@router.post("/items", response_model=DailyPlanOut)
def add_custom_plan_item(
    payload: CustomPlanItemCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    plan = ensure_default_plan_for_user(db, current_user.id)
    next_order = len(plan.items)
    db.add(
        DailyPlanItem(
            id=f"custom-{uuid.uuid4().hex[:10]}",
            plan_id=plan.id,
            title=payload.title.strip(),
            category=payload.category.strip() or "Custom",
            duration=payload.duration.strip() or "10 min",
            completed=False,
            is_custom=True,
            route=None,
            route_label=None,
            sort_order=next_order,
        )
    )
    db.commit()
    db.refresh(plan)
    return _plan_out(plan)


@router.post("/items/{item_id}/toggle", response_model=DailyPlanOut)
def toggle_plan_item(
    item_id: str,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    plan = ensure_default_plan_for_user(db, current_user.id)
    item = (
        db.query(DailyPlanItem)
        .filter(DailyPlanItem.id == item_id, DailyPlanItem.plan_id == plan.id)
        .first()
    )
    if not item:
        raise HTTPException(status_code=404, detail="Plan item not found")
    item.completed = not item.completed
    db.commit()
    db.refresh(plan)
    return _plan_out(plan)


@router.delete("/items/{item_id}", response_model=DailyPlanOut)
def delete_plan_item(
    item_id: str,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    plan = ensure_default_plan_for_user(db, current_user.id)
    item = (
        db.query(DailyPlanItem)
        .filter(DailyPlanItem.id == item_id, DailyPlanItem.plan_id == plan.id)
        .first()
    )
    if not item:
        raise HTTPException(status_code=404, detail="Plan item not found")
    db.delete(item)
    db.commit()
    db.refresh(plan)
    return _plan_out(plan)
