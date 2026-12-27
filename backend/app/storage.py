from functools import lru_cache
from pathlib import Path
from uuid import uuid4

from app.config import settings


@lru_cache
def _supabase_client():
    if not settings.supabase_url or not settings.supabase_service_role_key:
        raise RuntimeError("SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY are required for Supabase Storage")
    from supabase import create_client

    return create_client(settings.supabase_url, settings.supabase_service_role_key)


def upload_pdf(assignment_id: str, student_id: str, data: bytes) -> str:
    """Save a PDF and return its opaque storage key."""
    key = f"{assignment_id}/{student_id}/{uuid4()}.pdf"
    if settings.storage_backend == "supabase":
        _supabase_client().storage.from_(settings.supabase_storage_bucket).upload(
            path=key,
            file=data,
            content_type="application/pdf",
            upsert=False,
        )
        return key
    if settings.storage_backend != "local":
        raise RuntimeError("STORAGE_BACKEND must be 'local' or 'supabase'")
    root = Path(settings.upload_dir).resolve()
    target = (root / key).resolve()
    if root not in target.parents:
        raise RuntimeError("Invalid storage key")
    target.parent.mkdir(parents=True, exist_ok=True)
    target.write_bytes(data)
    return key


def download_pdf(key: str) -> bytes:
    if settings.storage_backend == "supabase":
        result = _supabase_client().storage.from_(settings.supabase_storage_bucket).download(key)
        if isinstance(result, bytes):
            return result
        return bytes(result)
    if settings.storage_backend != "local":
        raise RuntimeError("STORAGE_BACKEND must be 'local' or 'supabase'")
    root = Path(settings.upload_dir).resolve()
    target = (root / key).resolve()
    if root not in target.parents or not target.is_file():
        raise FileNotFoundError(key)
    return target.read_bytes()


def delete_pdf(key: str) -> None:
    if not key:
        return
    if settings.storage_backend == "supabase":
        _supabase_client().storage.from_(settings.supabase_storage_bucket).remove([key])
        return
    if settings.storage_backend != "local":
        raise RuntimeError("STORAGE_BACKEND must be 'local' or 'supabase'")
    root = Path(settings.upload_dir).resolve()
    target = (root / key).resolve()
    if root in target.parents and target.is_file():
        target.unlink()
