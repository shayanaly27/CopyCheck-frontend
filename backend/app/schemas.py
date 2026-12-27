from datetime import datetime
from typing import Literal

from pydantic import BaseModel, ConfigDict, EmailStr, Field


class LoginIn(BaseModel):
    email: EmailStr
    password: str = Field(min_length=1, max_length=256)


class UserOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: str
    email: EmailStr
    full_name: str
    student_number: str | None = None
    role: Literal["teacher", "student"]


class TokenOut(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user: UserOut


class CourseIn(BaseModel):
    code: str = Field(min_length=2, max_length=32)
    name: str = Field(min_length=2, max_length=200)


class CourseOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: str
    code: str
    name: str
    active: bool


class StudentCreate(BaseModel):
    full_name: str = Field(min_length=2, max_length=160)
    email: EmailStr
    student_number: str = Field(min_length=3, max_length=64)
    temporary_password: str = Field(min_length=8, max_length=128)


class AssignmentIn(BaseModel):
    course_id: str
    title: str = Field(min_length=2, max_length=240)
    instructions: str = Field(default="", max_length=10000)
    due_at: datetime
    max_file_size_mb: int = Field(default=10, ge=1, le=50)


class AssignmentOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: str
    course_id: str
    title: str
    instructions: str
    due_at: datetime
    max_file_size_mb: int
    status: str


class SubmissionOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: str
    assignment_id: str
    student_id: str
    file_name: str
    submitted_at: datetime


class CheckIn(BaseModel):
    process_count: int = Field(default=4, ge=1, le=8)
    threshold: int = Field(default=40, ge=0, le=100)


class CheckOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: str
    assignment_id: str
    process_count: int
    threshold: int
    status: str
    pair_count: int
    runtime_seconds: float | None
    error_message: str | None
    created_at: datetime
    completed_at: datetime | None


class PairOut(BaseModel):
    id: str
    submission_a_id: str
    student_a_name: str
    file_a: str
    submission_b_id: str
    student_b_name: str
    file_b: str
    score: float
    flagged: bool





