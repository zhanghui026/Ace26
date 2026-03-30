#!/bin/bash

LAN_IP="192.168.31.229"
PUBLIC_IP="114.254.3.166"
PORT="2222"
USER="huibot"

echo "🔐 Creating secure VNC tunnel..."

if nc -z -w 1 $LAN_IP 22 2>/dev/null; then
    ssh -N -L 5901:localhost:5900 $USER@$LAN_IP &
else
    ssh -N -L 5901:localhost:5900 -p $PORT $USER@$PUBLIC_IP &
fi

sleep 2
open vnc://localhost:5901

