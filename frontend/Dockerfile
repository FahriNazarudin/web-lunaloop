FROM node:22-alpine

WORKDIR /app

COPY package* .

RUN npm install

COPY . .

ENV BACKEND_URL=http://host.docker.internal:4000

CMD ["npm", "run", "dev"]

# docker build -t reactjs/lunaloop-frontend:1.0.0 .

# docker images

# docker run -d -p 5173:5173 reactjs/lunaloop-frontend:1.0.0

# docker ps
