
"""
Happy Paws - Intelligent Image Quality Validation.

Uses OpenCV and NumPy to assess image suitability
before AI-assisted veterinary image classification.
"""

import logging

import cv2
import numpy as np


logger = logging.getLogger(__name__)


# Experimental image quality thresholds.
MIN_WIDTH = 224
MIN_HEIGHT = 224
MIN_BLUR_SCORE = 50.0

LOW_BRIGHTNESS = 45.0
HIGH_BRIGHTNESS = 220.0


def assess_image_quality(image_file):
    """
    Assess image quality while preserving the original
    file position and existing response fields.
    """

    result = {
        "width": None,
        "height": None,
        "brightness": None,
        "blur_score": None,
        "warnings": [],
        "rejection_reasons": [],
        "accepted": False,
        "decision": "quality_unverified",
        "message": "",
    }

    original_position = None

    try:
        original_position = image_file.tell()
        image_file.seek(0)

        image_bytes = image_file.read()

        if not image_bytes:
            message = "The uploaded image is empty."

            result["warnings"].append(message)
            result["rejection_reasons"].append(message)
            result["decision"] = "invalid_image"
            result["message"] = message

            return result

        image_array = np.frombuffer(
            image_bytes,
            dtype=np.uint8,
        )

        image = cv2.imdecode(
            image_array,
            cv2.IMREAD_COLOR,
        )

        if image is None:
            message = (
                "The uploaded file could not be decoded "
                "as a valid image."
            )

            result["warnings"].append(message)
            result["rejection_reasons"].append(message)
            result["decision"] = "invalid_image"
            result["message"] = message

            return result

        height, width = image.shape[:2]

        result["width"] = int(width)
        result["height"] = int(height)

        gray = cv2.cvtColor(
            image,
            cv2.COLOR_BGR2GRAY,
        )

        brightness = float(np.mean(gray))

        blur_score = float(
            cv2.Laplacian(
                gray,
                cv2.CV_64F,
            ).var()
        )

        result["brightness"] = round(brightness, 2)
        result["blur_score"] = round(blur_score, 2)

        # Resolution validation.
        if width < MIN_WIDTH or height < MIN_HEIGHT:

            message = (
                "The image resolution is too low. "
                "Please upload a higher-resolution photo."
            )

            result["warnings"].append(message)
            result["rejection_reasons"].append(message)

        # Brightness remains advisory because a white
        # background can increase average brightness.
        if brightness < LOW_BRIGHTNESS:

            result["warnings"].append(
                "Image appears dark. "
                "Better lighting is recommended."
            )

        elif brightness > HIGH_BRIGHTNESS:

            result["warnings"].append(
                "Image appears very bright. "
                "Some details may be obscured."
            )

        # Sharpness validation.
        if blur_score < MIN_BLUR_SCORE:

            message = (
                "The uploaded image appears blurry. "
                "Please upload a clearer photograph "
                "of your pet."
            )

            result["warnings"].append(message)
            result["rejection_reasons"].append(message)

        # Final quality decision.
        if result["rejection_reasons"]:

            result["accepted"] = False
            result["decision"] = "poor_image_quality"

            result["message"] = (
                "The uploaded image is not sufficiently "
                "clear for reliable AI-assisted assessment. "
                "Please upload a clearer photograph."
            )

        else:

            result["accepted"] = True
            result["decision"] = "quality_passed"

            result["message"] = (
                "The image passed the preliminary "
                "image quality checks."
            )

        return result

    except Exception:

        logger.exception(
            "OpenCV image quality assessment failed"
        )

        message = (
            "Image quality could not be assessed. "
            "Please try uploading another photograph."
        )

        result["accepted"] = False
        result["decision"] = "quality_error"
        result["message"] = message

        result["warnings"].append(message)
        result["rejection_reasons"].append(message)

        return result

    finally:

        if original_position is not None:

            try:
                image_file.seek(original_position)

            except (OSError, ValueError):

                logger.warning(
                    "Could not restore image file position."
                )
