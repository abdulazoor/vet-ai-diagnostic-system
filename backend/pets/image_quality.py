"""Non-blocking OpenCV image quality assessment for Happy Paws."""

import logging

import cv2
import numpy as np

logger = logging.getLogger(__name__)


def assess_image_quality(image_file):
    """Return image dimensions, brightness, blur score and advisory warnings."""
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
            result["warnings"].append("The uploaded image is empty.")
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
        blur_score = float(cv2.Laplacian(gray, cv2.CV_64F).var())

        result["brightness"] = round(brightness, 2)
        result["blur_score"] = round(blur_score, 2)

        if width < 224 or height < 224:
            result["warnings"].append(
                "Low image resolution. A higher-resolution photo is recommended."
            )

        if brightness < 45:
            result["warnings"].append(
                "Image appears dark. Better lighting is recommended."
            )
        elif brightness > 220:
            result["warnings"].append(
                "Image appears very bright. Some details may be obscured."
            )

        if blur_score < 50:
            result["warnings"].append(
                "Image may be blurry. A sharper photo is recommended."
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
                logger.warning("Could not restore image file position.")
