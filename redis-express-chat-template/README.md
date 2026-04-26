# Instrucciones para ejecutar la aplicación
Pasos a seguir:
- Por terminal, ejecuta `npm install` para instalar las dependencias de Node.js necesarias.
- Por terminal, ejecuta `redis-server` para iniciar el servidor Redis. Aparecerá un mensaje "Ready to accept connections".
- Ejecuta `server.js` (el icono de 'Play' en la esquina superior derecha). Debería abrirse una ventana emergente con una url acabada en ` "/proxy/3000/"`). Si modificas este archivo, asegúrate de detenerlo y volverlo a arrancar.

Para simular varios usuarios, puedes duplicar varias veces la pestaña abierta en el paso anterior, la que acaba en `"/proxy/3000/"` (en la mayoría de navegadores, al hacer click derecho en una pestaña debería haber una opción como "Duplicar pestaña"). Entonces, en cada pestaña puedes introducir un nombre de usuario, y a continuación mensajes, y deberían aparecer en todas estas pestañas.

# Cambios necesarios para ejecutar en local
Si utilizas nuestro IDE, puedes ignorar esta sección.

Si quieres realizar este ejercicio localmente y ejecutarlo en tu ordenador, recuerda que deberás tener instalados Node.js y Redis.

El código del proyecto se ajustó para funcionar en nuestro IDE, así que serán necesarios un par de cambios en el `index.html` para que funcione en local:

- Modifica la línea `<script src="/proxy/3000/socket.io/socket.io.js"></script>` por `<script src="http://localhost:3000/socket.io/socket.io.js"></script>`.
- Modifica la línea `var socket = io({ path: '/proxy/3000/socket.io' });` por `var socket = io();`.