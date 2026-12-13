const express = require('express');
const cors = require('cors');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());

const categorias = [
  { id: 1, nombre: 'Lácteos y Perecederos', descripcion: 'Leche, quesos y derivados refrigerados' },
  { id: 2, nombre: 'Limpieza e Higiene', descripcion: 'Detergentes, jabones y artículos del hogar' },
  { id: 3, nombre: 'Bebidas y Refrescos', descripcion: 'Agua embotellada, jugos y refrescos' },
  { id: 4, nombre: 'Granos y Abarrotes', descripcion: 'Arroz, frijol, aceite y productos básicos' }
];

const productos = [
  { id: 101, categoria_id: 1, nombre: 'Leche Entera 1L (Caja 12 pzas)', precio_mayoreo: 264.00, stock: 150 },
  { id: 102, categoria_id: 2, nombre: 'Detergente Multiusos 1kg (Bulto 10 pzas)', precio_mayoreo: 310.00, stock: 85 },
  { id: 103, categoria_id: 3, nombre: 'Refresco Cola 600ml (Paquete 24 pzas)', precio_mayoreo: 288.00, stock: 200 },
  { id: 104, categoria_id: 4, nombre: 'Aceite Vegetal 900ml (Caja 12 pzas)', precio_mayoreo: 420.00, stock: 95 }
];

let pedidos = [
  {
    id: 1,
    cliente: 'Abarrotes La Esperanza',
    fecha: '2026-12-08',
    estatus: 'confirmado',
    items: [
      { producto_id: 101, nombre: 'Leche Entera 1L (Caja 12 pzas)', cantidad: 2, subtotal: 528.00 }
    ],
    total: 528.00
  }
];

app.get('/', (req, res) => {
  res.status(200).json({
    empresa: 'Comercializadora y Distribuidora de Abarrotes del Centro, S.A. de C.V.',
    servicio: 'API RESTful - Proyecto Integrador Etapa 3',
    tecnologia: 'Node.js + Express',
    formato: 'application/json',
    endpoints_disponibles: [
      'GET /api/categorias',
      'GET /api/productos',
      'GET /api/productos/:id',
      'GET /api/pedidos',
      'GET /api/pedidos/:id',
      'POST /api/pedidos',
      'PUT /api/pedidos/:id',
      'DELETE /api/pedidos/:id'
    ]
  });
});

// READ: Catálogos 
app.get('/api/categorias', (req, res) => {
  res.status(200).json({ exito: true, total: categorias.length, datos: categorias });
});

app.get('/api/productos', (req, res) => {
  res.status(200).json({ exito: true, total: productos.length, datos: productos });
});

app.get('/api/productos/:id', (req, res) => {
  const id = parseInt(req.params.id, 10);
  const producto = productos.find((p) => p.id === id);

  if (!producto) {
    return res.status(404).json({ exito: false, mensaje: `El producto con ID ${id} no existe.` });
  }

  res.status(200).json({ exito: true, datos: producto });
});

// CRUD: Pedidos
app.get('/api/pedidos', (req, res) => {
  res.status(200).json({ exito: true, total: pedidos.length, datos: pedidos });
});

app.get('/api/pedidos/:id', (req, res) => {
  const id = parseInt(req.params.id, 10);
  const pedido = pedidos.find((p) => p.id === id);

  if (!pedido) {
    return res.status(404).json({ exito: false, mensaje: `No se encontró el pedido con ID ${id}.` });
  }

  res.status(200).json({ exito: true, datos: pedido });
});

app.post('/api/pedidos', (req, res) => {
  const { cliente, items } = req.body;

  if (!cliente || !Array.isArray(items) || items.length === 0) {
    return res.status(400).json({
      exito: false,
      mensaje: 'Debe enviar "cliente" y un arreglo no vacío de "items".'
    });
  }

  let totalPedido = 0;
  const detalleProcesado = [];

  for (const item of items) {
    const producto = productos.find((p) => p.id === item.producto_id);
    if (!producto) {
      return res.status(404).json({ exito: false, mensaje: `Producto ${item.producto_id} no existe.` });
    }
    if (!item.cantidad || item.cantidad <= 0 || producto.stock < item.cantidad) {
      return res.status(400).json({
        exito: false,
        mensaje: `Stock insuficiente para "${producto.nombre}". Disponible: ${producto.stock}.`
      });
    }

    const subtotal = producto.precio_mayoreo * item.cantidad;
    totalPedido += subtotal;
    detalleProcesado.push({
      producto_id: producto.id,
      nombre: producto.nombre,
      cantidad: item.cantidad,
      subtotal
    });
  }

  detalleProcesado.forEach((detalle) => {
    const prod = productos.find((p) => p.id === detalle.producto_id);
    prod.stock -= detalle.cantidad;
  });

  const nuevoId = pedidos.length > 0 ? pedidos[pedidos.length - 1].id + 1 : 1;
  const nuevoPedido = {
    id: nuevoId,
    cliente,
    fecha: new Date().toISOString().split('T')[0],
    estatus: 'confirmado',
    items: detalleProcesado,
    total: totalPedido
  };

  pedidos.push(nuevoPedido);
  res.status(201).json({ exito: true, mensaje: 'Pedido registrado correctamente.', datos: nuevoPedido });
});

app.put('/api/pedidos/:id', (req, res) => {
  const id = parseInt(req.params.id, 10);
  const indice = pedidos.findIndex((p) => p.id === id);

  if (indice === -1) {
    return res.status(404).json({ exito: false, mensaje: `Pedido ${id} no encontrado.` });
  }

  const { cliente, estatus } = req.body;
  const estatusPermitidos = ['confirmado', 'en_ruta', 'entregado', 'cancelado'];

  if (estatus && !estatusPermitidos.includes(estatus)) {
    return res.status(400).json({
      exito: false,
      mensaje: `Estatus inválido. Use: ${estatusPermitidos.join(', ')}.`
    });
  }

  pedidos[indice] = {
    ...pedidos[indice],
    cliente: cliente || pedidos[indice].cliente,
    estatus: estatus || pedidos[indice].estatus
  };

  res.status(200).json({ exito: true, mensaje: 'Pedido actualizado.', datos: pedidos[indice] });
});

app.delete('/api/pedidos/:id', (req, res) => {
  const id = parseInt(req.params.id, 10);
  const indice = pedidos.findIndex((p) => p.id === id);

  if (indice === -1) {
    return res.status(404).json({ exito: false, mensaje: `Pedido ${id} no encontrado.` });
  }

  const pedidoEliminado = pedidos.splice(indice, 1)[0];
  pedidoEliminado.items.forEach((item) => {
    const prod = productos.find((p) => p.id === item.producto_id);
    if (prod) prod.stock += item.cantidad;
  });

  res.status(200).json({
    exito: true,
    mensaje: 'Pedido eliminado y stock restaurado.',
    datos: pedidoEliminado
  });
});

app.use((req, res) => {
  res.status(404).json({ exito: false, mensaje: 'Endpoint no encontrado.' });
});

app.listen(PORT, () => {
  console.log(`Servidor API REST ejecutándose en el puerto ${PORT}`);
});
