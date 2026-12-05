// Validaciones de los formularios de Stog (funciones puras: reciben datos y devuelven
// un mensaje de error, o '' si todo está bien). Vienen de las reglas de la Parte 1 (HTML + JS).

// Correo básico: tiene @ y un punto después
export function validarCorreo(correo) {
  const c = (correo || '').trim()
  if (c === '') return 'El correo electrónico es obligatorio.'
  if (c.length > 100) return 'El correo no puede tener más de 100 caracteres.'
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(c)) return 'Ingresa un correo válido, por ejemplo nombre@correo.cl.'
  return ''
}

export function validarContrasena(contrasena) {
  if (!contrasena) return 'La contraseña es obligatoria.'
  if (contrasena.length < 6) return 'La contraseña debe tener al menos 6 caracteres.'
  if (contrasena.length > 20) return 'La contraseña no puede tener más de 20 caracteres.'
  return ''
}

export function validarNombre(valor, etiqueta, minimo = 3, maximo = 50) {
  const v = (valor || '').trim()
  if (v === '') return etiqueta + ' es obligatorio.'
  if (v.length < minimo) return etiqueta + ' debe tener al menos ' + minimo + ' caracteres.'
  if (v.length > maximo) return etiqueta + ' no puede tener más de ' + maximo + ' caracteres.'
  return ''
}

export function validarEdad(edad) {
  if (String(edad).trim() === '') return 'La edad es obligatoria.'
  const n = Number(edad)
  if (isNaN(n)) return 'La edad debe contener solamente números.'
  if (!Number.isInteger(n) || n < 18 || n > 100) return 'La edad debe estar entre 18 y 100 años.'
  return ''
}

const DOMINIOS_ADMITIDOS = ['@duoc.cl', '@profesor.duoc.cl', '@gmail.com']

// Para los usuarios que crea el administrador: solo dominios admitidos
export function validarCorreoAdmitido(correo) {
  const error = validarCorreo(correo)
  if (error) return error
  const c = correo.trim().toLowerCase()
  if (!DOMINIOS_ADMITIDOS.some((d) => c.endsWith(d))) {
    return 'Solo se permiten correos @duoc.cl, @profesor.duoc.cl o @gmail.com.'
  }
  return ''
}

// Calcula el dígito verificador con el algoritmo módulo 11 y lo compara con el ingresado
export function validarRun(run) {
  const limpio = (run || '').trim().toUpperCase()
  if (limpio === '') return 'El RUN es obligatorio.'
  if (limpio.length < 7 || limpio.length > 9) return 'El RUN debe tener entre 7 y 9 caracteres (ej: 190110222).'
  if (!/^[0-9]{6,8}[0-9K]$/.test(limpio)) return 'El RUN ingresado no es válido.'

  const cuerpo = limpio.slice(0, -1)
  const dvIngresado = limpio.slice(-1)
  let suma = 0
  let multiplicador = 2
  for (let i = cuerpo.length - 1; i >= 0; i--) {
    suma += parseInt(cuerpo.charAt(i), 10) * multiplicador
    multiplicador = multiplicador < 7 ? multiplicador + 1 : 2
  }
  const mod = 11 - (suma % 11)
  const dvEsperado = mod === 11 ? '0' : mod === 10 ? 'K' : String(mod)
  return dvIngresado === dvEsperado ? '' : 'El RUN ingresado no es válido.'
}

// Dirección de entrega: calle, región y comuna son obligatorias
export function validarDireccion({ calle, region, comuna }) {
  if ((calle || '').trim() === '') return 'La calle es obligatoria.'
  if ((calle || '').length > 300) return 'La dirección no puede superar los 300 caracteres.'
  if (!region) return 'Selecciona una región.'
  if (!comuna) return 'Selecciona una comuna.'
  return ''
}

export function validarEntero(valor, etiqueta = 'El valor', minimo = 0, maximo = Infinity) {
  if (String(valor ?? '').trim() === '') return etiqueta + ' es obligatorio.'
  const numero = Number(valor)
  if (!Number.isInteger(numero)) return etiqueta + ' debe ser un número entero.'
  if (numero < minimo) return etiqueta + ' no puede ser menor que ' + minimo + '.'
  if (numero > maximo) return etiqueta + ' no puede superar ' + maximo + '.'
  return ''
}

// Reglas de la pauta: código mínimo 3 caracteres; nombre hasta 100; descripción opcional hasta 500;
// stock crítico opcional. El precio se deja como entero mayor a 0 (pesos chilenos no usan decimales).
export function validarProducto(p) {
  const errores = {}
  const codigo = (p.codigo || '').trim()
  if (p.codigo !== undefined && codigo === '') errores.codigo = 'El código es obligatorio.'
  else if (codigo && codigo.length < 3) errores.codigo = 'El código debe tener al menos 3 caracteres.'
  const nombre = (p.nombre || '').trim()
  if (nombre === '') errores.nombre = 'El nombre del producto es obligatorio.'
  else if (nombre.length > 100) errores.nombre = 'El nombre no puede superar los 100 caracteres.'
  const descripcion = (p.descripcion || '').trim()
  if (descripcion.length > 500) errores.descripcion = 'La descripción no puede superar los 500 caracteres.'
  if (!p.categoria) errores.categoria = 'Selecciona una categoría.'
  const errorPrecio = validarEntero(p.precio, 'El precio', 1)
  if (errorPrecio) errores.precio = errorPrecio
  const errorStock = validarEntero(p.stock, 'El stock', 0)
  if (errorStock) errores.stock = errorStock
  const sinCritico = p.stockCritico === undefined || p.stockCritico === null || String(p.stockCritico).trim() === ''
  if (!sinCritico) {
    const errorCritico = validarEntero(p.stockCritico, 'El stock crítico', 0)
    if (errorCritico) errores.stockCritico = errorCritico
  }
  if (p.enOferta) {
    const oferta = Number(p.precioOferta)
    if (!Number.isInteger(oferta) || oferta < 1 || oferta >= Number(p.precio)) {
      errores.precioOferta = 'El precio de oferta debe ser un entero mayor a 0 y menor que el precio normal.'
    }
  }
  return errores
}
