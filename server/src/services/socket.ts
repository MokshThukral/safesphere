import { Server as HttpServer } from 'http';
import { Server, Socket } from 'socket.io';

let io: Server | null = null;

export function initSocket(httpServer: HttpServer, clientUrl: string): Server {
  io = new Server(httpServer, {
    cors: { origin: '*', methods: ['GET', 'POST'] },
  });

  io.on('connection', (socket: Socket) => {
    console.log(`🔌 Client connected: ${socket.id}`);

    socket.on('join-area', (data: { lat: number; lng: number }) => {
      const room = `area-${Math.floor(data.lat * 10)}-${Math.floor(data.lng * 10)}`;
      socket.join(room);
    });

    socket.on('new-incident', (data: any) => {
      io?.emit('incident-alert', data);
    });

    socket.on('incident-update', (data: any) => {
      io?.emit('incident-status-update', data);
    });

    socket.on('disconnect', () => {
      console.log(`🔌 Client disconnected: ${socket.id}`);
    });
  });

  return io;
}

export function getIO(): Server | null {
  return io;
}
