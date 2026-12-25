"""FaceViTBench offline verification & evaluation scoring package (`fvb-vault`)."""

from .d0_autopsy import compute_embedding_isotropy, hist_moments_and_quantiles, run_d0_tail_autopsy
from .metrics_ijb import (
    build_template_embeddings,
    evaluate_ijb_verification,
    evaluate_pairwise_10fold_accuracy,
    evaluate_tinyface_identification,
)
from .metrics_ins2 import (
    DEFAULT_INS2_FARS,
    build_verification_metrics,
    evaluate_ins2_features,
    read_ins2_protocol,
)

__all__ = [
    "DEFAULT_INS2_FARS",
    "build_template_embeddings",
    "build_verification_metrics",
    "compute_embedding_isotropy",
    "evaluate_ijb_verification",
    "evaluate_ins2_features",
    "evaluate_pairwise_10fold_accuracy",
    "evaluate_tinyface_identification",
    "hist_moments_and_quantiles",
    "read_ins2_protocol",
    "run_d0_tail_autopsy",
]
