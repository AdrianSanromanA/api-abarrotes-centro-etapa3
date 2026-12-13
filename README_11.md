# API Abarrotes Centro (Etapa 3)

API REST desarrollada con **Node.js** y **Express** para gestionar el catálogo de productos y los pedidos al mayoreo de un negocio de abarrotes. Es parte del Proyecto Integrador (etapa 3) de la UVM: servicio web con operaciones CRUD, intercambio de mensajes en JSON y pruebas con Postman.

## Problemática

El negocio levantaba pedidos de forma manual, lo que causaba errores en totales, ventas de productos sin existencia y poca visibilidad del inventario. Esta API centraliza el catálogo y los pedidos, calcula los totales automáticamente y mantiene el stock actualizado.

## Tecnologías

- Node.js
- Express
- Formato de intercambio: JSON
- Pruebas: Postman

## Requisitos

- [Node.js](https://nodejs.org) 18 o superior
- npm (se instala junto con Node.js)

## Instalación y ejecución

```bash
# 1. Clonar el repositorio
git clone https://github.com/AdrianSanromanA/api-abarrotes-centro-etapa3.git
cd api-abarrotes-centro-etapa3

# 2. Instalar dependencias
npm install

# 3. Iniciar el servidor
node server.js
```

Si todo sale bien, la terminal muestra:

```
Servidor API REST ejecutándose en el puerto 3000
```

La API queda disponible en `http://localhost:3000`.

## Endpoints

| Método | Ruta | Descripción |
|--------|------|-------------|
| GET | `/api/productos` | Lista el catálogo con precio de mayoreo y stock |
| POST | `/api/pedidos` | Crea un pedido, calcula subtotales y total, y descuenta el stock |
| PUT | `/api/pedidos/:id` | Actualiza un pedido y ajusta el inventario |
| DELETE | `/api/pedidos/:id` | Elimina un pedido y restaura el stock |

Cualquier otra ruta responde `404` con:

```json
{ "exito": false, "mensaje": "Endpoint no encontrado." }
```

## Formato de las respuestas

Todas las respuestas son JSON con esta estructura:

| Campo | Descripción |
|-------|-------------|
| `exito` | `true` si la operación funcionó, `false` si hubo error |
| `mensaje` | Texto que explica el resultado |
| `datos` | Información solicitada (producto, pedido o lista) |

## Ejemplos de uso

### Consultar productos

```
GET http://localhost:3000/api/productos
```

Respuesta (`200 OK`, resumida):

```json
{
  "exito": true,
  "total": 4,
  "datos": [
    {
      "id": 101,
      "categoria_id": 1,
      "nombre": "Leche Entera 1L (Caja 12 pzas)",
      "precio_mayoreo": 264,
      "stock": 150
    }
  ]
}
```

### Crear un pedido

```
POST http://localhost:3000/api/pedidos
Content-Type: application/json
```

```json
{
  "cliente": "Miscelánea San José",
  "items": [
    { "producto_id": 101, "cantidad": 3 },
    { "producto_id": 103, "cantidad": 2 }
  ]
}
```

Respuesta (`201 Created`, resumida):

```json
{
  "exito": true,
  "mensaje": "Pedido registrado correctamente.",
  "datos": {
    "id": 2,
    "cliente": "Miscelánea San José",
    "estatus": "confirmado",
    "items": [
      { "producto_id": 101, "nombre": "Leche Entera 1L (Caja 12 pzas)", "cantidad": 3, "subtotal": 792 },
      { "producto_id": 103, "nombre": "Refresco Cola 600ml (Paquete 24 pzas)", "cantidad": 2, "subtotal": 576 }
    ],
    "total": 1368
  }
}
```

### Actualizar un pedido

```
PUT http://localhost:3000/api/pedidos/2
Content-Type: application/json
```

Se envía el mismo formato de cuerpo que en el POST. Responde `200 OK` con el mensaje `"Pedido actualizado."`.

### Eliminar un pedido

```
DELETE http://localhost:3000/api/pedidos/2
```

Responde `200 OK` con el mensaje `"Pedido eliminado y stock restaurado."`.

## Pruebas con Postman

1. Inicia el servidor con `node server.js`.
2. Abre Postman y crea una solicitud con el método y la URL del endpoint.
3. En las solicitudes POST y PUT, ve a **Body → raw → JSON** y pega el cuerpo de ejemplo.
4. Presiona **Send** y revisa el código de estado y la respuesta.

Códigos esperados: `200` (consulta, actualización y eliminación), `201` (pedido creado) y `404` (ruta no definida).

## Notas

- Los datos se almacenan en memoria, por lo que se reinician cada vez que se detiene el servidor.
- El archivo `.gitignore` excluye `node_modules/` y `.env`.

## Planeación

Tablero de Trello: https://trello.com/b/SuEp0vwc/api-abarrotes

## Autores

- Diego Tepox Aldama
- Adrián Sanroman 
