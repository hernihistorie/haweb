#!/bin/bash
# Check out the submodules:
#   - bulanci-map-sorter, without its gigabytes of map data (see below), and
#   - magdb-transcriptions, a private repository (see the end of this script).
#
# bulanci-map-sorter:
# Two things are needed for that:
#   - a partial ("blobless") clone, so file contents are only downloaded
#     when they actually get checked out, and
#   - a sparse checkout, so only the root files and maps_metadata/ get
#     checked out (and therefore downloaded).
#
# `git submodule update --init` can't do this on its own: it checks out the
# whole tree right after cloning, before a sparse checkout can be configured.
# So the first clone is done by hand here, and from then on plain
# `git submodule update` keeps respecting the settings.
#
# Safe to re-run. To shrink a submodule that was already cloned in full:
#   git submodule deinit -f src/data/bulanci-map-sorter
#   rm -rf .git/modules/src/data/bulanci-map-sorter
#   ./update_submodules.sh
set -euo pipefail
cd "$(dirname "$0")"

# `git submodule update` leaves a submodule on a detached HEAD, so `git pull`
# inside it (e.g. from VS Code) fails. Put it on a local branch tracking the
# upstream branch instead, still at the commit recorded in this repository.
attach_branch() {
    local submodule=$1 branch
    branch=$(git config -f .gitmodules "submodule.$submodule.branch" || echo main)
    if ! git -C "$submodule" symbolic-ref -q HEAD >/dev/null; then
        if ! git -C "$submodule" rev-parse -q --verify "refs/heads/$branch" >/dev/null ||
            git -C "$submodule" merge-base --is-ancestor "$branch" HEAD; then
            # The branch doesn't exist yet, or is behind (or at) this commit:
            # move it here, no commits are lost.
            git -C "$submodule" checkout -q -B "$branch"
        else
            echo "warning: local branch '$branch' in $submodule has commits that aren't" >&2
            echo "in the recorded commit; leaving HEAD detached. Merge or reset it by hand." >&2
        fi
    fi
    if git -C "$submodule" symbolic-ref -q HEAD >/dev/null; then
        git -C "$submodule" branch -q --set-upstream-to="origin/$branch"
    fi
}

SUBMODULE=src/data/bulanci-map-sorter
SPARSE_DIRS=(maps_metadata maps_images web_images)

git submodule init "$SUBMODULE"

if [ ! -e "$SUBMODULE/.git" ]; then
    gitdir=$(git rev-parse --git-path "modules/$SUBMODULE")
    if [ -e "$gitdir" ]; then
        echo "error: $gitdir exists but $SUBMODULE is not checked out." >&2
        echo "Remove it (rm -rf '$gitdir') and run this script again." >&2
        exit 1
    fi
    url=$(git config "submodule.$SUBMODULE.url")
    git clone --filter=blob:none --no-checkout "$url" "$SUBMODULE"
    # Move the clone's .git into .git/modules/, like a regular submodule.
    git submodule absorbgitdirs "$SUBMODULE"
fi

# Never run the sparse-checkout commands below unless the submodule really is
# its own repository: in a directory without .git, git walks up and applies
# them to this repository instead.
if [ ! -e "$SUBMODULE/.git" ]; then
    echo "error: $SUBMODULE is not a git repository" >&2
    exit 1
fi

# Cone mode: all files in the root directory, plus the listed directories.
git -C "$SUBMODULE" sparse-checkout set --cone "${SPARSE_DIRS[@]}"

# Check out the commit recorded in this repository.
# After the --no-checkout clone the submodule's index is empty, but it's already at that
# commit, so plain `git submodule update` would leave it empty; force the checkout then
# (an empty index means there are no local changes to lose).
if [ -z "$(git -C "$SUBMODULE" ls-files)" ]; then
    git submodule update --force "$SUBMODULE"
else
    git submodule update "$SUBMODULE"
fi

attach_branch "$SUBMODULE"

# magdb-transcriptions is a private repository. If you do not have access,
# the site builds without the magazine transcriptions.
# On the server, deploy.sh sets REQUIRE_MAGDB_TRANSCRIPTIONS=1. Then a failed
# fetch stops the deploy, and the site does not go live without transcriptions.
MAGDB=src/data/magdb-transcriptions
if git submodule update --init "$MAGDB"; then
    attach_branch "$MAGDB"
elif [ "${REQUIRE_MAGDB_TRANSCRIPTIONS:-}" = 1 ]; then
    echo "error: could not fetch $MAGDB, and REQUIRE_MAGDB_TRANSCRIPTIONS=1." >&2
    exit 1
else
    echo "warning: could not fetch $MAGDB (a private repository)." >&2
    echo "The site builds without magazine transcriptions." >&2
fi
