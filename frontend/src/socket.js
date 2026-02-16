import { io } from 'socket.io-client';

let socket = null;

export function connectSocket(userId) {
  if (!userId) return null;
  if (socket) return socket;
  socket = io('http://localhost:3000', {
    withCredentials: true,
    query: { userId }
  });
  return socket;
}

export function disconnectSocket() {
  if (socket) {
    socket.disconnect();
    socket = null;
  }
}

export function getSocket() {
  return socket;
}




