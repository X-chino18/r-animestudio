const express = require('express');
const path = require('path');

const app = express();
const PUERTO = 3000;

app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

const productos = [
    {
        id: 1,
        nombre: 'Camiseta Goku',
        descripcion: 'Diseño inspirado en Dragon Ball.',
        precio: 40.00,
        categoria: 'Camisetas',
        imagen: 'imagenes/Camiseta de Goku.jpg'
    },
    {
        id: 2,
        nombre: 'Camiseta Naruto',
        descripcion: 'Diseño inspirado en Naruto.',
        precio: 40.00,
        categoria: 'Camisetas',
        imagen: 'imagenes/Camiseta de Naruto.jpg'
    },
    {
        id: 3,
        nombre: 'Zapatillas personalizadas de Goku y Vegeta',
        descripcion: 'Diseño personalizado de Goku y Vegeta.',
        precio: 60.00,
        categoria: 'Zapatillas',
        imagen: 'imagenes/Zapatillas personalizadas de goku y vegeta.jpg'
    },
    {
        id: 4,
        nombre: 'Zapatillas Luffy',
        descripcion: 'Diseño personalizado inspirado en One Piece.',
        precio: 60.00,
        categoria: 'Zapatillas',
        imagen: 'imagenes/Zapatillas personalizadas luffy.jpg'
    }
];

const mensajes = [];

app.get('/api/menu', (req, res) => {
    res.json(productos);
});

app.post('/api/contacto', (req, res) => {
    const { nombre, correo, mensaje } = req.body || {};

    if (
        typeof nombre !== 'string' || !nombre.trim() ||
        typeof correo !== 'string' || !correo.trim() || !correo.includes('@') ||
        typeof mensaje !== 'string' || !mensaje.trim()
    ) {
        return res.status(400).json({
            error: 'Completa todos los campos y escribe un correo válido.'
        });
    }

    const nuevoMensaje = {
        id: mensajes.length + 1,
        nombre: nombre.trim(),
        correo: correo.trim(),
        mensaje: mensaje.trim(),
        fecha: new Date().toISOString()
    };

    mensajes.push(nuevoMensaje);
    console.log('Nuevo mensaje recibido:', nuevoMensaje);

    return res.status(201).json({
        texto: `¡Gracias, ${nuevoMensaje.nombre}! Tu mensaje fue enviado correctamente.`
    });
});

app.get('/api/mensajes', (req, res) => {
    res.json(mensajes);
});

app.listen(PUERTO, () => {
    console.log(`Servidor listo en http://localhost:${PUERTO}`);
});
