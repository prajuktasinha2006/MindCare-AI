from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from ..database import get_db
from ..models import CrisisHelpline

router = APIRouter(prefix="/api/support", tags=["support"])


@router.get("/helplines")
def list_helplines(db: Session = Depends(get_db)):
    rows = db.query(CrisisHelpline).order_by(CrisisHelpline.sort_order.asc()).all()
    primary = []
    other = []
    for h in rows:
        item = {
            "id": h.id,
            "region": h.region,
            "name": h.name,
            "contact": h.contact,
            "numbers": h.numbers or [],
            "copyValue": h.copy_value,
            "tel": h.tel,
            "url": h.url,
            "type": h.description,
        }
        if h.is_primary_india:
            primary.append(item)
        else:
            other.append(item)
    return {"primaryIndia": primary, "additional": other}
