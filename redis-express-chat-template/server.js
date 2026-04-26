const express = require('express');
const http = require('http');
const socketIO = require('socket.io');
const session = require('express-session');

//IMPORTAMOS
const Redis = require('ioredis');
const RedisStore = require('connect-redis').default;


const app = express();
const server = http.createServer(app);
const io = socketIO(server);

// Crear cliente y publisher de Redis para la sesión
const redisClient = new Redis();
const publisher = new Redis();

// Configurar la sesión de Express para usar el almacenamiento de Redis
const sessionMiddleware = session({
  // Definir store
  store: new RedisStore({ client: redisClient }),
  secret: 'mySecret',
  saveUninitialized: false,
  resave: false,
  cookie: {
    httpOnly: true,
    secure: false, // En producción, debería ser true si estás usando HTTPS
    maxAge: 86400000 // 24 horas
  }
});

app.use(sessionMiddleware);

// Middleware para servir la página principal
app.get('/', (req, res) => {
  res.sendFile(__dirname + '/index.html');
});

// Compartir la sesión entre Express y Socket.io
io.use((socket, next) => {
  sessionMiddleware(socket.request, {}, next);
});

// Configurar suscriptor de Redis y suscribirse a 'chat-channel'
const subscriber = new Redis();
subscriber.subscribe('chat-channel');

// Escuchar mensajes globales de Redis y transmitir a los clientes de Socket.io
subscriber.on('message', (channel, message) => {
  io.emit('chat message', message);
});

io.on('connection', (socket) => {
  // Recuperar la sesión del handshake
  const session = socket.request.session;

  // Emitir el estado de la sesión al cliente
  socket.emit('session status', { loggedIn: !!session.username });

  console.log(`Un usuario se ha conectado con la sesión ID: ${session.id}`);

  // Escuchar el evento 'add user'
  socket.on('add user', (username) => {
    session.username = username; // Almacenar el nombre de usuario en la sesión
    session.save();
    socket.emit('login', { username: username });
  });

  // Escuchar mensajes del cliente y publicarlos en Redis
  socket.on('chat message', (msg) => {
    const username = session.username || 'Anónimo';
    const message = `${username}: ${msg}`;
    // Publicar el mensaje en el canal 'chat-channel' de Redis
    publisher.publish('chat-channel', message);
  });

  socket.on('disconnect', () => {
    console.log(`Un usuario con la sesión ID: ${session.id} se ha desconectado`);
    // No es necesario desuscribirse aquí porque hay un único suscriptor global
  });
});

server.listen(3000, () => {
  console.log('Servidor escuchando en *:3000');
});
