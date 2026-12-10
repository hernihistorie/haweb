#!/bin/bash
set -e
echo 'Launching deploy script for haweb'

DEPLOY_BRANCH="master"

ssh -t hhbox.hernihistorie.cz "
    echo 'Please enter password for $USER@hhbox.hernihistorie.cz' &&
    sudo -u deploy -i bash -c '
        cd /home/deploy/haweb &&
        git -c core.sshCommand=\"ssh -i /home/deploy/keys/haweb-read -o IdentitiesOnly=yes\" fetch origin $DEPLOY_BRANCH &&
        git reset --hard origin/$DEPLOY_BRANCH &&
        REQUIRE_MAGDB_TRANSCRIPTIONS=1 ./update_submodules.sh &&
        docker image prune -f --filter label=project=haweb &&
        docker build --label project=haweb -t haweb . &&
        (docker builder prune -f --filter type=regular --filter until=1h ||
            echo Could not prune the build cache, deploying anyway)
    ' &&
    sudo systemctl restart haweb.service
    echo Done!
"
