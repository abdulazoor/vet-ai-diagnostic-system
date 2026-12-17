
"""Django-to-AI bridge for Happy Paws veterinary image classification.

Dog AI:
    Runs the existing TensorFlow/Keras worker using ai/.venv.

Cat AI:
    Runs the TensorFlow.js worker using Node.js and the model in
    public/cat-ai-model/.

Rabbit AI:
    Runs the TensorFlow.js worker using Node.js and the model in
    public/rabbit-ai-model/.

    Supported preliminary visual categories:
        - Redness_Irritation
        - Wound_Crusting

All workers operate outside the Django Python environment.
Private uploaded images are copied to temporary files for inference.

AI predictions provide preliminary classification support only.
They do not constitute a confirmed veterinary diagnosis.
"""

import json
import logging
import math
import os
from pathlib import Path
import subprocess
import tempfile

from django.conf import settings

logger = logging.getLogger(__name__)

MAX_AI_IMAGE_BYTES = 10 * 1024 * 1024
AI_TIMEOUT_SECONDS = 120


class ModelInferenceError(Exception):
    """The AI worker could not produce a valid prediction."""


# =====================================================
# 1. PRIVATE TEMPORARY IMAGE HANDLING
# =====================================================

def _copy_image_to_temporary_file(image_file):
    """Copy a private uploaded image to a temporary file for inference."""
    temp_path = None

    try:
        with tempfile.NamedTemporaryFile(
            prefix="happy_paws_ai_",
            suffix=".img",
            delete=False,
        ) as temporary_file:
            temp_path = Path(temporary_file.name)

            image_file.seek(0)
            total = 0

            while True:
                chunk = image_file.read(1024 * 1024)

                if not chunk:
                    break

                total += len(chunk)

                if total > MAX_AI_IMAGE_BYTES:
                    raise ModelInferenceError(
                        "Image exceeds the AI input limit."
                    )

                temporary_file.write(chunk)

            if total == 0:
                raise ModelInferenceError("Image is empty.")

        return temp_path

    except Exception:
        if temp_path is not None:
            try:
                temp_path.unlink(missing_ok=True)
            except OSError:
                logger.warning(
                    "Unable to remove temporary AI image: %s",
                    temp_path,
                )

        raise


# =====================================================
# 2. AI PREDICTION VALIDATION
# =====================================================

def _parse_prediction(stdout):
    """Validate the JSON prediction returned by an AI worker."""
    try:
        result = json.loads(stdout.strip())

        label = result["label"]
        confidence = float(result["confidence"])

    except (ValueError, KeyError, TypeError, AttributeError) as exc:
        raise ModelInferenceError(
            "AI worker returned an invalid result."
        ) from exc

    if (
        not isinstance(label, str)
        or not label.strip()
        or not math.isfinite(confidence)
        or not 0 <= confidence <= 1
    ):
        raise ModelInferenceError(
            "AI worker returned an invalid prediction."
        )

    return {
        "label": label,
        "confidence": confidence,
    }


# =====================================================
# 3. SHARED AI WORKER EXECUTION
# =====================================================

def _run_worker(command, image_file, worker_name, parser=_parse_prediction):
    """Execute an AI worker and return its validated prediction."""
    temp_path = None

    try:
        temp_path = _copy_image_to_temporary_file(image_file)

        completed = subprocess.run(
            command(temp_path),
            capture_output=True,
            text=True,
            timeout=AI_TIMEOUT_SECONDS,
            check=False,
            encoding="utf-8",
            errors="replace",
            env={
                **os.environ,
                "TF_CPP_MIN_LOG_LEVEL": "2",
            },
        )

        if completed.returncode != 0:
            logger.error(
                "%s worker exited %s: %s",
                worker_name,
                completed.returncode,
                completed.stderr[-1500:],
            )

            raise ModelInferenceError(
                f"{worker_name} worker failed to classify image."
            )

        return parser(completed.stdout)

    except subprocess.TimeoutExpired as exc:
        raise ModelInferenceError(
            f"{worker_name} prediction timed out."
        ) from exc

    except OSError as exc:
        raise ModelInferenceError(
            f"{worker_name} worker could not be started."
        ) from exc

    finally:
        if temp_path is not None:
            try:
                temp_path.unlink(missing_ok=True)
            except OSError:
                logger.warning(
                    "Unable to remove temporary AI image: %s",
                    temp_path,
                )


# =====================================================
# 4. DOG AI CLASSIFIER
# Existing implementation preserved
# =====================================================

def classify_dog_skin_image(image_file):
    """Return {'label': str, 'confidence': float} for a dog skin image."""
    root = Path(settings.BASE_DIR).resolve().parent

    python_path = Path(
        getattr(
            settings,
            "HAPPY_PAWS_AI_PYTHON_PATH",
            root / "ai" / ".venv" / "Scripts" / "python.exe",
        )
    )

    worker_path = Path(
        getattr(
            settings,
            "HAPPY_PAWS_AI_WORKER_PATH",
            root / "ai" / "predict_worker.py",
        )
    )

    model_path = Path(
        getattr(
            settings,
            "HAPPY_PAWS_AI_MODEL_PATH",
            root / "ai" / "models" / "dog_skin_mobilenetv2.keras",
        )
    )

    labels_path = Path(
        getattr(
            settings,
            "HAPPY_PAWS_AI_LABELS_PATH",
            root / "ai" / "models" / "dog_skin_labels.json",
        )
    )

    if not all(
        path.is_file()
        for path in (
            python_path,
            worker_path,
            model_path,
            labels_path,
        )
    ):
        raise ModelInferenceError(
            "AI interpreter, worker, model or labels is missing."
        )

    return _run_worker(
        command=lambda temp_path: [
            str(python_path),
            str(worker_path),
            str(temp_path),
            str(model_path),
            str(labels_path),
        ],
        image_file=image_file,
        worker_name="Dog AI",
    )


# =====================================================
# 5. CAT AI CLASSIFIER
# Existing implementation preserved
# =====================================================

def classify_cat_skin_image(image_file):
    """Return {'label': str, 'confidence': float} for a cat skin image."""
    root = Path(settings.BASE_DIR).resolve().parent

    node_path = str(
        getattr(
            settings,
            "HAPPY_PAWS_CAT_AI_NODE_PATH",
            "node",
        )
    )

    worker_path = Path(
        getattr(
            settings,
            "HAPPY_PAWS_CAT_AI_WORKER_PATH",
            root / "ai" / "predict_cat_worker.cjs",
        )
    )

    model_directory = Path(
        getattr(
            settings,
            "HAPPY_PAWS_CAT_AI_MODEL_DIRECTORY",
            root / "public" / "cat-ai-model",
        )
    )

    required_files = (
        worker_path,
        model_directory / "model.json",
        model_directory / "metadata.json",
        model_directory / "weights.bin",
    )

    if not all(path.is_file() for path in required_files):
        raise ModelInferenceError(
            "Cat AI worker, model or metadata is missing."
        )

    return _run_worker(
        command=lambda temp_path: [
            node_path,
            str(worker_path),
            str(temp_path),
        ],
        image_file=image_file,
        worker_name="Cat AI",
    )


# =====================================================
# 6. RABBIT AI CLASSIFIER
# New implementation
# =====================================================

def classify_rabbit_skin_image(image_file):
    """
    Return a preliminary visual classification for a rabbit hock image.

    Expected result:
        {
            "label": str,
            "confidence": float,
        }

    Supported visual categories:
        - Redness_Irritation
        - Wound_Crusting

    This experimental model does not establish a clinical diagnosis
    or determine whether a rabbit is healthy.
    """

    root = Path(settings.BASE_DIR).resolve().parent

    node_path = str(
        getattr(
            settings,
            "HAPPY_PAWS_RABBIT_AI_NODE_PATH",
            "node",
        )
    )

    worker_path = Path(
        getattr(
            settings,
            "HAPPY_PAWS_RABBIT_AI_WORKER_PATH",
            root / "ai" / "predict_rabbit_worker.cjs",
        )
    )

    model_directory = root / "public" / "rabbit-ai-model"

    required_files = (
        worker_path,
        model_directory / "model.json",
        model_directory / "metadata.json",
        model_directory / "weights.bin",
    )

    missing_files = [
        file_path.name
        for file_path in required_files
        if not file_path.is_file()
    ]

    if missing_files:
        logger.error(
            "Rabbit AI required files are missing: %s",
            ", ".join(missing_files),
        )

        raise ModelInferenceError(
            "Rabbit AI worker, model or metadata is missing."
        )

    prediction = _run_worker(
        command=lambda temp_path: [
            node_path,
            str(worker_path),
            str(temp_path),
        ],
        image_file=image_file,
        worker_name="Rabbit AI",
    )

    supported_labels = {
        "Redness_Irritation",
        "Wound_Crusting",
    }

    if prediction["label"] not in supported_labels:
        logger.error(
            "Rabbit AI returned an unsupported category: %s",
            prediction["label"],
        )

        raise ModelInferenceError(
            "Rabbit AI returned an unsupported prediction category."
        )

    return prediction

# =====================================================
# 7. HAMSTER AI CLASSIFIER
# =====================================================

def classify_hamster_skin_image(image_file):
    """
    Return a preliminary visual classification for a hamster wound image.

    Supported visual categories:
        - Wound_Crusting
        - Open_Wound

    Experimental classification only.
    This model cannot establish a clinical diagnosis
    or determine whether a hamster is healthy.
    """

    root = Path(settings.BASE_DIR).resolve().parent

    node_path = str(
        getattr(
            settings,
            "HAPPY_PAWS_HAMSTER_AI_NODE_PATH",
            "node",
        )
    )

    worker_path = Path(
        getattr(
            settings,
            "HAPPY_PAWS_HAMSTER_AI_WORKER_PATH",
            root / "ai" / "predict_hamster_worker.cjs",
        )
    )

    model_directory = root / "public" / "hamster-ai-model"

    required_files = (
        worker_path,
        model_directory / "model.json",
        model_directory / "metadata.json",
        model_directory / "weights.bin",
    )

    missing_files = [
        file_path.name
        for file_path in required_files
        if not file_path.is_file()
    ]

    if missing_files:
        logger.error(
            "Hamster AI required files are missing: %s",
            ", ".join(missing_files),
        )

        raise ModelInferenceError(
            "Hamster AI worker, model or metadata is missing."
        )

    prediction = _run_worker(
        command=lambda temp_path: [
            node_path,
            str(worker_path),
            str(temp_path),
        ],
        image_file=image_file,
        worker_name="Hamster AI",
    )

    supported_labels = {
        "Wound_Crusting",
        "Open_Wound",
    }

    if prediction["label"] not in supported_labels:
        logger.error(
            "Hamster AI returned an unsupported category: %s",
            prediction["label"],
        )

        raise ModelInferenceError(
            "Hamster AI returned an unsupported prediction category."
        )

    return prediction

# =====================================================
# 8. PRELIMINARY IMAGE VALIDATION
# =====================================================


def verify_pet_species(image_file, expected_species):
    """Return the experimental species gate decision, not a diagnosis."""
    expected_species = expected_species.strip().lower()
    if expected_species not in {"dog", "cat", "rabbit", "hamster"}:
        raise ModelInferenceError("Unsupported pet species.")

    root = Path(settings.BASE_DIR).resolve().parent
    python_path = Path(getattr(settings, "HAPPY_PAWS_AI_PYTHON_PATH",
                               root / "ai" / ".venv" / "Scripts" / "python.exe"))
    worker_path = Path(getattr(settings, "HAPPY_PAWS_SPECIES_WORKER_PATH",
                               root / "ai" / "predict_species_worker.py"))
    if not python_path.is_file() or not worker_path.is_file():
        raise ModelInferenceError("Species verification worker is missing.")

    def parse_species(stdout):
        try:
            result = json.loads(stdout.strip())
            decision = result["decision"]
            accepted = result["accepted"]
            score = float(result["species_score"])
            if (result["status"] != "success"
                    or result["expected_species"] != expected_species
                    or type(accepted) is not bool
                    or not math.isfinite(score) or not 0 <= score <= 1
                    or decision not in {"species_verified", "species_mismatch",
                                        "unverified_species", "uncertain_species"}
                    or accepted != (decision == "species_verified")
                    or (accepted and result["detected_species"] != expected_species)
                    or not isinstance(result["message"], str)
                    or not result["message"].strip()):
                raise ValueError("Invalid species decision")
            return result
        except (ValueError, KeyError, TypeError, AttributeError) as exc:
            raise ModelInferenceError("Invalid species verification result.") from exc

    return _run_worker(
        command=lambda temp_path: [str(python_path), str(worker_path),
                                   str(temp_path), expected_species],
        image_file=image_file, worker_name="Species verification",
        parser=parse_species,
    )


def validate_pet_image(image_file, expected_species):
    """Run quality first, then species verification; never classify wounds here."""
    from .image_quality import assess_image_quality

    original_position = image_file.tell()
    try:
        image_file.seek(0, 2)
        size = image_file.tell()
        image_file.seek(0)
        if size > MAX_AI_IMAGE_BYTES:
            return {"accepted": False, "decision": "invalid_image",
                    "message": "Image exceeds the 10 MB AI input limit.",
                    "warnings": []}
        quality = assess_image_quality(image_file)
        if quality.get("accepted") is not True:
            return {**quality, "accepted": False, "stage": "quality"}
        species = verify_pet_species(image_file, expected_species)
        return {**species, "stage": "species", "quality": quality,
                "warnings": quality["warnings"]}
    finally:
        image_file.seek(original_position)
