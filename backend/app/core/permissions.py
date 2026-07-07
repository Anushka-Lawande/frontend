from fastapi import Depends, HTTPException

from app.core.dependencies import get_current_user


def get_current_teacher(
    current_user=Depends(get_current_user)
):

    if current_user["role"] != "teacher":
        raise HTTPException(
            status_code=403,
            detail="Teacher access required"
        )

    return current_user