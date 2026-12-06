from pydantic import BaseModel


class DistrictBase(BaseModel):
    district_id: str
    name: str
    region: str | None = None


class DistrictCreate(DistrictBase):
    pass
