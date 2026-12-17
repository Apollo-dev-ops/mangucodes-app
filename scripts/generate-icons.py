#!/usr/bin/env python3
"""Backward-compatible entry point for generating ManguCodes brand assets.

All platform assets are derived from the supplied image in
assets/images/mangucodes-logo-source.png. This wrapper prevents the retired
vector mark from overwriting the approved logo.
"""
from pathlib import Path
import subprocess
import sys


if __name__ == "__main__":
    generator = Path(__file__).resolve().with_name("prepare-brand-assets.py")
    subprocess.run([sys.executable, str(generator)], check=True)
