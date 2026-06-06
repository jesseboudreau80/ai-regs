from typing import Optional
from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session
from pydantic import BaseModel
from datetime import date

from backend.db.database import get_db
from backend.db.models import Framework

router = APIRouter(prefix="/frameworks", tags=["frameworks"])


class FrameworkOut(BaseModel):
    id: str
    name: str
    jurisdiction: str
    region: str
    category: str
    status: str
    effectiveDate: Optional[date]
    complianceDeadline: Optional[date]
    appliesTo: str
    keyRequirements: str
    penalties: str
    summary: str
    sourceUrl: str
    lastUpdated: Optional[date]
    tags: Optional[list[str]]

    model_config = {"from_attributes": True}

    @classmethod
    def from_orm_obj(cls, fw: Framework) -> "FrameworkOut":
        return cls(
            id=fw.id,
            name=fw.name,
            jurisdiction=fw.jurisdiction,
            region=fw.region,
            category=fw.category,
            status=fw.status,
            effectiveDate=fw.effective_date,
            complianceDeadline=fw.compliance_deadline,
            appliesTo=fw.applies_to,
            keyRequirements=fw.key_requirements,
            penalties=fw.penalties,
            summary=fw.summary,
            sourceUrl=fw.source_url,
            lastUpdated=fw.last_updated,
            tags=fw.tags or [],
        )


@router.get("", response_model=list[FrameworkOut])
def list_frameworks(
    region: Optional[str] = Query(None),
    status: Optional[str] = Query(None),
    category: Optional[str] = Query(None),
    q: Optional[str] = Query(None, description="Search name/jurisdiction"),
    db: Session = Depends(get_db),
):
    query = db.query(Framework)
    if region:
        query = query.filter(Framework.region == region)
    if status:
        query = query.filter(Framework.status == status)
    if category:
        query = query.filter(Framework.category == category)
    if q:
        like = f"%{q}%"
        query = query.filter(
            Framework.name.ilike(like) | Framework.jurisdiction.ilike(like)
        )
    frameworks = query.order_by(Framework.name).all()
    return [FrameworkOut.from_orm_obj(fw) for fw in frameworks]


@router.get("/{framework_id}", response_model=FrameworkOut)
def get_framework(framework_id: str, db: Session = Depends(get_db)):
    fw = db.query(Framework).filter(Framework.id == framework_id).first()
    if not fw:
        raise HTTPException(status_code=404, detail="Framework not found")
    return FrameworkOut.from_orm_obj(fw)
