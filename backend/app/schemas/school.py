from pydantic import BaseModel


class SchoolBase(BaseModel):
    school_id: str
    name: str
    district: str
    category: str | None = None


class SchoolCreate(SchoolBase):
    pass
