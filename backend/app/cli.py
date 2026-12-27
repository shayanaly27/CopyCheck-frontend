import argparse
from getpass import getpass

from sqlalchemy import select

from app.database import Base, SessionLocal, engine
from app.models import User
from app.security import hash_password


def create_teacher(email: str, full_name: str) -> None:
    normalized_email = email.strip().casefold()
    password = getpass("Temporary teacher password (minimum 12 characters): ")
    confirm = getpass("Confirm password: ")
    if len(password) < 12:
        raise SystemExit("Password must contain at least 12 characters.")
    if password != confirm:
        raise SystemExit("Passwords do not match.")

    Base.metadata.create_all(bind=engine)
    with SessionLocal() as db:
        if db.scalar(select(User.id).where(User.email == normalized_email)):
            raise SystemExit("An account with this email already exists.")
        db.add(
            User(
                email=normalized_email,
                full_name=full_name.strip(),
                password_hash=hash_password(password),
                role="teacher",
            )
        )
        db.commit()
    print(f"Teacher account created for {normalized_email}.")


def main() -> None:
    parser = argparse.ArgumentParser(description="CopyCheck administration commands")
    commands = parser.add_subparsers(dest="command", required=True)
    teacher = commands.add_parser("create-teacher", help="Create a teacher login account")
    teacher.add_argument("--email", required=True)
    teacher.add_argument("--name", required=True)
    args = parser.parse_args()

    if args.command == "create-teacher":
        create_teacher(args.email, args.name)


if __name__ == "__main__":
    main()

