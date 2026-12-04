
"""OpenCV-based image quality assessment for Happy Paws.

Provides non-blocking quality warnings for veterinary images.
Does not alter images or replace AI model preprocessing.
"""

import logging

import cv2
import numpy as np

logger = logging.getLogger(__name__)


def assess_image_quality(image_file):
    """Assess image quality without modifying the original image.

    Returns a dictionary containing image dimensions, brightness,
    blur score, and human-readable warnings.

    Quality warnings are advisory, not clinical conclusions.
    """
    result = {
        "width": None,
        "height": None,
        "brightness": None,
        "blur_score": None,
        "warnings": [],
    }

    original_position = None

    try:
        original_position = image_file.tell()
        image_file.seek(0)

        image_bytes = image_file.read()

        if not image_bytes:
            result["warnings"].append(
                "The uploaded image is empty."
            )
            return result

        image_array = np.frombuffer(image_bytes, dtype=np.uint8)
        image = cv2.imdecode(image_array, cv2.IMREAD_COLOR)

        if image is None:
            result["warnings"].append(
                "The uploaded file could not be decoded as an image."
            )
            return result

        height, width = image.shape[:2]

        result["width"] = int(width)
        result["height"] = int(height)

        gray = cv2.cvtColor(image, cv2.COLOR_BGR2GRAY)

        brightness = float(np.mean(gray))
        blur_score = float(
            cv2.Laplacian(gray, cv2.CV_64F).var()
        )

        result["brightness"] = round(brightness, 2)
        result["blur_score"] = round(blur_score, 2)

        if width < 224 or height < 224:
            result["warnings"].append(
                "Image resolution is low. "
                "A clearer, higher-resolution image is recommended."
            )

        if brightness < 45:
            result["warnings"].append(
                "The image appears too dark. "
                "Consider taking another photo with better lighting."
            )

        elif brightness > 220:
            result["warnings"].append(
                "The image appears very bright. "
                "Some details may be difficult to distinguish."
            )

        if blur_score < 50:
            result["warnings"].append(
                "The image may be blurry. "
                "Consider capturing a sharper image."
            )

        return result

    except Exception:
        logger.exception("OpenCV image quality assessment failed")
        result["warnings"].append(
            "Image quality could not be assessed."
        )
        return result

    finally:
        if original_position is not None:
            try:
                image_file.seek(original_position)
            except (OSError, ValueError):
                logger.warning(
                    "Could not restore image file position."
                )
