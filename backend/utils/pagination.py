
import math


def calculate_pagination(
    total_records: int,
    page: int,
    page_size: int
):
    """
    Calculate pagination values for database queries.
    """

    # Validate pagination inputs

    if total_records < 0:
        raise ValueError("Total records cannot be negative.")

    if page < 1:
        raise ValueError("Page must be at least 1.")

    if page_size < 1:
        raise ValueError("Page size must be at least 1.")


    # Calculate database offset

    offset = (page - 1) * page_size


    # Calculate total number of pages

    total_pages = math.ceil(
        total_records / page_size
    )


    # Return pagination information

    return {
        "total": total_records,
        "page": page,
        "page_size": page_size,
        "total_pages": total_pages,
        "offset": offset
    }
