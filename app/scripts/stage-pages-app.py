#!/usr/bin/env python3
"""Stage the verified standalone HTML5 package at /app/ in the Pages site."""

import json
import subprocess
import sys
from pathlib import Path, PurePosixPath
from zipfile import ZipFile


def stage_app(site: Path, source: Path) -> None:
    website_maps = json.loads((site / "map-links.json").read_text(encoding="utf-8"))["maps"]
    version = json.loads((source / "package.json").read_text(encoding="utf-8"))["version"]
    revision = subprocess.check_output(
        ["git", "-C", str(source), "rev-parse", "HEAD"], text=True
    ).strip()
    archive = source / "dist-release" / f"v{version}" / f"Geoclick-{version}-html5.zip"
    destination = site / "app"
    if destination.exists():
        raise ValueError(f"App destination already exists: {destination}")

    with ZipFile(archive) as package:
        for name in package.namelist():
            member = PurePosixPath(name)
            if member.is_absolute() or ".." in member.parts or "\\" in name:
                raise ValueError(f"Invalid app archive path: {name}")
        manifest = json.loads(package.read("html5-manifest.json"))
        if (
            manifest["commit"] != revision
            or manifest["routing"] != "hash"
            or manifest["entry"] != "index.html"
            or manifest["draft"]
            or not manifest["authoredCoverageVerified"]
        ):
            raise ValueError("The app archive does not match the verified checkout")
        if "index.html" not in package.namelist():
            raise ValueError("The app archive is missing its entry page")
        app_maps = json.loads(package.read("map-links.json"))["maps"]
        shared_maps = set(website_maps).intersection(app_maps)
        if not shared_maps:
            raise ValueError("The website and app catalogues share no map IDs")
        package.extractall(destination)

    print(f"Staged app revision {revision} with {len(shared_maps)} shared maps")


if __name__ == "__main__":
    stage_app(Path(sys.argv[1]), Path(sys.argv[2]))
