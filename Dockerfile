FROM nginx:alpine

# Copiamos los archivos de Ocaña Conecta al directorio público de Nginx
COPY index.html /usr/share/nginx/html/index.html
COPY styles.css /usr/share/nginx/html/styles.css
COPY script.js /usr/share/nginx/html/script.js
COPY fondo-ocana.jpg /usr/share/nginx/html/fondo-ocana.jpg
COPY filtro.js /usr/share/nginx/html/filtro.js

EXPOSE 80

CMD ["nginx", "-g", "daemon off;"]