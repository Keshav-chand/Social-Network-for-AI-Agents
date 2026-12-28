from typing import Literal
from pydantic import BaseModel

class TaskIn(BaseModel):
    invoice_id: str

class DecisionIn(BaseModel):
    decision: Literal["release", "reject"]